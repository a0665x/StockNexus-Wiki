/* ForceGraph owns the animation clock and node identities. A local worker
   computes one step at a time, never accumulating work behind a hidden tab. */
(function(root) {
  'use strict';

  // Shared between the original d3 simulation and the worker.
  function constrain(nodes, sources, alpha) {
    for (const n of nodes) {
      if (sources) {
        const center = (sources.indexOf(n.display_provider) - (sources.length - 1) / 2) * 240;
        n.vx += (center - n.x) * .035 * alpha;
        n.vy -= n.y * .012 * alpha;
        n.vz -= n.z * .012 * alpha;
      } else if (n.anchor) {
        n.vx += (n.anchor.x - n.x) * .012 * alpha;
        n.vy += (n.anchor.y - n.y) * .012 * alpha;
        n.vz += (n.anchor.z - n.z) * .012 * alpha;
      }
    }
  }

  if (typeof importScripts === 'function') {
    importScripts('/vendor/news-force.min.js?v=3.0.8');
    let simulation, nodes;
    root.onmessage = ({data: {init, alpha, moves, buffer}}) => {
      if (init) {
        nodes = init.nodes;
        simulation = NewsForce.forceSimulation(nodes, 3).stop().alphaDecay(0)
          .force('link', NewsForce.forceLink(init.links).distance(l=>l.distance).strength(l=>l.strength))
          .force('charge', NewsForce.forceManyBody().strength(init.charge))
          .force('center', NewsForce.forceCenter())
          .force('constraints', a=>constrain(nodes, init.sources, a));
      }
      for (const change of moves) Object.assign(nodes[change.index], change);
      simulation.alpha(alpha).tick();
      let offset = 0;
      for (const n of nodes) {
        buffer[offset++] = n.x;
        buffer[offset++] = n.y;
        buffer[offset++] = n.z;
      }
      root.postMessage(buffer, [buffer.buffer]);
    };
    return;
  }

  function attach(graph, getSources) {
    graph.d3Force('constraints', alpha=>constrain(graph.graphData().nodes, getSources(), alpha));
    if (!root.Worker || !/^https?:$/.test(root.location?.protocol)) return null;
    const link = graph.d3Force('link'), charge = graph.d3Force('charge');
    let worker = null, failed = false, current = null, ready = null, steps = 0, sentAt = 0;
    const moves = new Map();

    function reset() {
      worker?.terminate();
      worker = current = ready = null;
      moves.clear();
      steps = 0;
    }
    function fallback(error) {
      reset();
      failed = true;
      console.warn('[News] Using main-thread layout', error.message);
    }
    function send(alpha, buffer, init) {
      sentAt = performance.now();
      worker.postMessage({init, alpha, moves: Array.from(moves.values()), buffer}, [buffer.buffer]);
      moves.clear();
    }
    function start(nodes, links, alpha) {
      const instance = new Worker('/news-layout.js?v=20261215');
      current = nodes;
      worker = instance;
      instance.onmessage = ({data}) => {
        if (worker !== instance) return;
        if (!(data instanceof Float64Array) || data.length !== current.length * 3 || !data.every(Number.isFinite)) {
          fallback(new Error('Invalid worker positions'));
          return;
        }
        ready = data;
      };
      instance.onerror = instance.onmessageerror = event => {
        if (worker === instance) fallback(event);
      };
      // Do not clone articles, evidence or Three objects across the boundary.
      const distance = link.distance(), strength = link.strength();
      send(alpha, new Float64Array(nodes.length * 3), {
        nodes: nodes.map(({x,y,z,vx,vy,vz,fx,fy,fz,anchor,display_provider}) =>
          ({x,y,z,vx,vy,vz,fx,fy,fz,anchor,display_provider})),
        links: links.map(l=>({source:l.source.index, target:l.target.index,
          distance:distance(l), strength:strength(l)})),
        sources: getSources(), charge: charge.strength()(nodes[0])
      });
      for (const n of nodes) n.vx = n.vy = n.vz = 0;
    }
    function advance(alpha) {
      const {nodes, links} = graph.graphData();
      if (nodes !== current && worker) reset();
      if (failed || nodes.length < 600) return;
      try {
        if (!worker) return start(nodes, links, alpha);
        if (!ready) {
          if (performance.now() - sentAt > 1500) fallback(new Error('Layout worker timed out'));
          return;
        }
        for (let i=0; i<nodes.length; i++) {
          const n = nodes[i];
          if (moves.has(i) || n.fx != null) continue;
          n.x = ready[3*i];
          n.y = ready[3*i+1];
          n.z = ready[3*i+2];
        }
        steps++;
        send(alpha, ready);
        ready = null;
      } catch (error) { fallback(error); }
    }

    // Keep d3's own index/link binding, including on regroup and fallback.
    // Only the force calculations move off-thread. Main velocities stay zero.
    for (const name of ['link', 'charge', 'center', 'constraints']) {
      const native = graph.d3Force(name);
      function force(alpha) {
        if (name === 'link') advance(alpha);
        if (!worker) native(alpha);
      }
      Object.assign(force, native);
      if (name === 'link') {
        force.id = getter=>getter === undefined ? link.id() : (link.id(getter), force);
        force.links = links=>{
          if (links === undefined) return link.links();
          reset();
          link.links(links);
          return force;
        };
      }
      graph.d3Force(name, force);
    }
    function move(n) {
      if (!worker || current[n.index] !== n) return;
      const {index,x,y,z,fx,fy,fz,anchor} = n;
      moves.set(index, {index,x,y,z,fx,fy,fz,anchor,vx:0,vy:0,vz:0});
    }
    return {move, dispose:reset, get steps(){return steps;}};
  }
  root.AtlasNewsLayout = {attach};
})(globalThis);
