/* News only. ForceGraph still owns every simulation object, position and material.
   Snapshot their final world transforms after the time lens and glow have run. */
(function(root){
  'use strict';
  // Incremental loads can create multiple copies of the same primitive.
  const shapes = new WeakMap();
  function shape(geometry) {
    if (!shapes.has(geometry)) shapes.set(geometry, geometry.type + JSON.stringify(geometry.parameters));
    return shapes.get(geometry);
  }
  function createBatch(template, capacity, nodes) {
    const geometry = template.geometry.clone();
    const material = template.material.clone();
    const rgba = new root.NewsThree.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    geometry.setAttribute('color', rgba);
    material.vertexColors = true;
    material.color.set(0xffffff);
    material.opacity = 1;
    material.transparent = true;
    // Translucent edges must not occlude later edges or the nodes behind them.
    material.depthWrite = nodes;
    const mesh = new root.NewsThree.InstancedMesh(geometry, material, capacity);
    mesh.name = nodes ? 'News nodes' : 'News links';
    mesh.renderOrder = nodes ? 1 : 0;
    mesh.frustumCulled = false; // Layout and dragging invalidate cached bounds.
    mesh.raycast = () => {}; // Picking uses the original nodes in AtlasInteraction.
    return mesh;
  }

  function attach(graph) {
    if (!root.NewsThree || !graph?.renderer?.()?.capabilities?.isWebGL2) return null;
    const scene = graph.scene();
    const before = scene.onBeforeRender, after = scene.onAfterRender;
    const batches = new Map(), hidden = [];
    function release(mesh) {
      scene.remove(mesh);
      mesh.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    function restore() {
      for (const object of hidden) object.visible = true;
      hidden.length = 0;
    }
    function dispose() {
      restore();
      if (scene.onBeforeRender === prepare) scene.onBeforeRender = before;
      if (scene.onAfterRender === finish) scene.onAfterRender = after;
      for (const mesh of batches.values()) release(mesh);
      batches.clear();
    }
    function fill(rows, key) {
      if (!rows.length) return;
      const first = rows[0][key];
      if (!first?.isMesh || !first.material?.color ||
          first.geometry.type !== (key === '__threeObj' ? 'SphereGeometry' : 'CylinderGeometry')) return;
      const signature = shape(first.geometry);
      let mesh = batches.get(key);
      if (!mesh || mesh.instanceMatrix.count < rows.length ||
          shape(mesh.geometry) !== signature || mesh.material.type !== first.material.type) {
        if (mesh) release(mesh);
        mesh = createBatch(first, rows.length, key === '__threeObj');
        batches.set(key, mesh);
        scene.add(mesh);
      }
      const rgba = mesh.geometry.attributes.color;
      let count = 0;
      for (const row of rows) {
        const object = row[key];
        // Only instance identical unmodified primitives. Unexpected shapes keep
        // their normal draw path, including during asynchronous graph refreshes.
        if (!object?.visible || !object.parent || shape(object.geometry) !== signature ||
            object.material?.type !== mesh.material.type || object.children.length) continue;
        const {color, opacity} = object.material;
        mesh.setMatrixAt(count, object.matrixWorld);
        rgba.setXYZW(count++, color.r, color.g, color.b, opacity);
        hidden.push(object);
        object.visible = false;
      }
      mesh.count = count;
      mesh.visible = count > 0;
      mesh.instanceMatrix.needsUpdate = true;
      rgba.needsUpdate = true;
    }
    function prepare(renderer, current, camera, target) {
      before.call(this, renderer, current, camera, target);
      restore();
      for (const mesh of batches.values()) mesh.visible = false;
      if (camera !== graph.camera()) return;
      try {
        const {nodes, links} = graph.graphData();
        if (nodes.length < 100) return;
        fill(nodes, '__threeObj');
        fill(links, '__lineObj');
      } catch (error) {
        dispose();
        console.warn('[News] Using individual meshes', error);
      }
    }
    function finish(...args) {
      restore();
      after.apply(this, args);
    }
    scene.onBeforeRender = prepare;
    scene.onAfterRender = finish;
    return {dispose};
  }
  root.AtlasNewsBatches = {attach};
})(globalThis);
