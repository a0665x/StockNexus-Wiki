"""BDD for stock-specific, append-only LLM concepts. No network or paid calls."""

import unittest

import test_research
from news_atlas.wiki import classifier
from news_atlas.wiki.research import now
from test_wiki import proposal


class EvolutionTests(unittest.TestCase):
    setUp = test_research.ResearchTests.setUp
    add = test_research.ResearchTests.add

    def publish(self, name, suffix, **fields):
        def runner(s, j, a, c):
            self.hints = a['_taxonomy'].get('concept_hints', [])
            p = proposal(a)
            p['nodes'][0]['classification']['candidates'] = [
                dict(facet='topic', label=name, definition='先進封裝產能與交期', **fields)]
            return {'proposal': p}
        self.service.runner = runner
        self.add('Data center capex demand ' + suffix, suffix)

    def dynamic(self):
        return [term for term in self.store.graph()['taxonomy']['terms'] if term.get('dynamic')]

    def test_stock_reuses_legacy_candidates_and_aliases_without_rewriting_taxonomy(self):
        before = self.store.graph()
        cutoff = now()
        self.publish('CoWoS 封裝', 'b')
        term, = self.dynamic()
        self.publish('ＣｏＷｏＳ封裝', 'c', aliases=['晶圓級封裝'], label_en='CoWoS packaging')
        self.assertIn('CoWoS 封裝', [x['label'] for x in self.hints])
        self.publish('晶圓級封裝', 'd')
        current, = self.dynamic()
        self.assertEqual(current['id'], term['id'])
        self.assertEqual(len(current['opinion_ids']), 3)
        self.assertEqual(current['translations']['en']['label'], 'CoWoS packaging')
        self.assertEqual(self.store.graph()['taxonomy']['revision_id'], before['taxonomy']['revision_id'])
        self.assertEqual(self.store.graph(as_of=cutoff)['opinion_index'], before['opinion_index'])
        self.assertEqual(self.store.graph(as_of=cutoff)['taxonomy'], before['taxonomy'])
        self.assertEqual(current['unassessed_count'], 1)
        self.assertEqual(classifier.enqueue(self.store, 'fixture', 'low')['status'], 'unchanged')

    def test_alias_does_not_erase_unrelated_classification(self):
        previous = self.store.graph()['opinion_index']
        tax = self.research.read('taxonomy')
        tax['terms'][3]['aliases'].append('電力能源')
        self.research.update_taxonomy(dict(expected_revision=tax['revision_id'], terms=tax['terms']))
        self.assertEqual(self.store.graph()['opinion_index'], previous)

    def test_l2_filter_unknown_is_not_negative_evidence(self):
        self.publish('先進封裝', 'b')
        term, = self.dynamic()
        ast = dict(op='term', value=term['id'])
        def selected(f):
            return self.research.prepare(dict(query='總覽', filter_ast=f))[1]['opinions']
        self.assertEqual([n['revision_id'] for n in selected(ast)], term['opinion_ids'])
        self.assertFalse(selected(dict(op='not', arg=ast)))
        self.assertIn(term['id'], self.research.prepare(dict(query='先進封裝'))[0]['soft_terms'])

    def test_review_is_opt_in_scoped_resumable_and_immutable(self):
        self.publish('先進封裝', 'b')
        term, = self.dynamic()
        original = self.store.graph()
        cutoff = now()
        args = (self.store, 'fixture', 'medium', term['id'])
        preview = classifier.concept_review(*args)
        self.assertEqual((preview['pending'], preview['total'], preview['min_calls']), (1,1,1))
        self.assertEqual(classifier.concept_review(*args, dates={'start':'2000-01-01','end':'2000-02-01'})['total'], 0)
        with self.assertRaises(ValueError):
            classifier.concept_review(*args, confirmation='changed')
        self.assertEqual(self.store.graph()['classification_jobs'], [])
        def runner(s,j,a,c):
            self.assertEqual([t['id'] for t in a['taxonomy']['terms']], [term['id']])
            return {'proposal':{'opinions':[dict(opinion_revision=n['id'], candidates=[], unclassified_reason='',
                     labels=[dict(term_id=term['id'], rationale='封裝需求', confidence='high')]) for n in a['opinions']]}}
        self.service.runner = runner
        job = classifier.concept_review(*args, confirmation=preview['confirmation'])
        with self.assertRaises(ValueError):
            classifier.concept_review(*args, confirmation=preview['confirmation'])
        self.service.tick()
        result = self.research.read('job', job['job_id'])
        self.assertEqual(result['status'],'completed',result['error'])
        self.assertEqual(result['payload']['done'], 1)
        self.assertEqual(classifier.concept_review(*args)['pending'], 0)
        updated, = self.dynamic()
        self.assertEqual(len(updated['opinion_ids']), 2)
        self.assertEqual(self.store.graph(as_of=cutoff)['opinion_index'], original['opinion_index'])
        self.assertEqual(self.store.graph()['version'], original['version'])
        for row in self.store.graph()['opinion_index']:
            self.assertIn('driver.demand', row['classification_terms'])

    def test_explicit_negative_is_distinct_from_unknown(self):
        self.publish('封裝', 'b')
        term, = self.dynamic()
        args = (self.store, 'fixture', 'low', term['id'])
        self.service.runner = lambda s,j,a,c: {'proposal':{'opinions':[
            dict(opinion_revision=n['id'], labels=[], candidates=[], unclassified_reason='不相關')
            for n in a['opinions']]}}
        classifier.concept_review(*args, confirmation=classifier.concept_review(*args)['confirmation'])
        self.service.tick()
        excluding = dict(op='not', arg=dict(op='term', value=term['id']))
        results = self.research.prepare(dict(query='總覽',filter_ast=excluding))[1]['opinions']
        self.assertEqual(len(results),1)
        self.assertNotIn(term['id'],results[0]['labels'])
        self.assertEqual(classifier.concept_review(*args)['pending'],0)

    def test_irrelevant_alias_does_not_spend_a_fusion_call(self):
        test_research.ResearchTests.save(self)
        tax=self.research.read('taxonomy')
        tax['terms'][3]['aliases'].append('燃料轉型')
        self.research.update_taxonomy(dict(expected_revision=tax['revision_id'],terms=tax['terms']))
        self.research.refresh_live()
        self.service.tick()
        self.assertEqual(self.calls.count('research_fusion'),1)
        self.assertEqual(self.research.read('lenses')['lenses'][0]['refresh_state'],'fresh')

    query = test_research.ResearchTests.query
    complete = test_research.ResearchTests.complete

    def test_cache_delta_switches_categories_without_creating_a_new_l1_revision(self):
        from news_atlas.wiki.view_sync import GraphViews
        views=GraphViews()
        self.publish('先進封裝','b')
        term,=self.dynamic()
        initial=views.read(self.store,{})
        args=(self.store,'fixture','medium',term['id'])
        self.service.runner=lambda s,j,a,c:{'proposal':{'opinions':[
            dict(opinion_revision=n['id'],labels=[],candidates=[],unclassified_reason='other')
            for n in a['opinions']]}}
        classifier.concept_review(*args,confirmation=classifier.concept_review(*args)['confirmation'])
        self.service.tick()
        delta=views.read(self.store,{'since':[initial['token']]})
        self.assertEqual(delta['kind'],'delta')
        self.assertEqual(delta['set']['taxonomy']['terms'][-1]['unassessed_count'],0)
        self.assertNotIn('version',delta['set'])
        self.assertEqual(views.read(self.store,{'since':[delta['token']]})['kind'],'unchanged')

    def test_review_does_not_replace_older_labels_on_rejection(self):
        self.publish('關鍵字','b')
        term,=self.dynamic()
        original=self.store.graph()['opinion_index']
        args=(self.store,'fixture','medium',term['id'])
        self.service.runner=lambda s,j,a,c:{'proposal':{'opinions':[
            dict(opinion_revision=n['id'],labels=[dict(term_id='driver.demand',rationale='x',confidence='high')],
                 candidates=[],unclassified_reason='') for n in a['opinions']]}}
        job=classifier.concept_review(*args,confirmation=classifier.concept_review(*args)['confirmation'])
        self.service.tick()
        self.assertEqual(self.research.read('job',job['job_id'])['status'],'failed')
        self.assertEqual(original,self.store.graph()['opinion_index'])
        self.assertEqual(classifier.concept_review(*args)['pending'],1)

    def test_scoped_ids_do_not_leak_between_stocks_or_facets(self):
        from unittest.mock import patch
        from news_atlas.wiki import concepts
        self.publish('高階製程','b')
        original,=self.dynamic()
        with patch.object(concepts,'stock_scope',return_value='TWSE:2330'):
            other,=self.dynamic()
            self.assertNotEqual(other['id'],original['id'])
        with patch.object(concepts,'stock_scope',return_value='PROJECT:test'):
            self.assertEqual(self.dynamic(),[])
        tax=self.research.read('taxonomy')
        tax['terms'][3]['aliases'].append('高階製程')
        self.research.update_taxonomy(dict(expected_revision=tax['revision_id'],terms=tax['terms']))
        self.assertEqual(self.dynamic()[0]['id'],original['id'])

    def test_http_preview_and_confirmation_bind_model_without_touching_sources(self):
        import io, json
        from unittest.mock import Mock,patch
        from news_atlas.wiki.research import handle_research,Research
        self.publish('先進封裝','b')
        term,=self.dynamic()
        def post(path,**extra):
            handler=Mock()
            handler.command='POST'
            raw=json.dumps(dict(instrument=self.store.instrument,concept_id=term['id'],model='fixture',**extra)).encode()
            handler.headers={'Content-Type':'application/json','Content-Length':str(len(raw))}
            handler.rfile=io.BytesIO(raw)
            with patch.object(Research,'observe_news',side_effect=AssertionError('unexpected reingest')):
                handle_research(handler,self.service,path,{},True)
            return handler.json_response.call_args.args
        code,plan=post('concept-preview')
        self.assertEqual(code,200)
        with self.assertRaises(ValueError):
            post('concept-review',confirmation=plan['confirmation'],reasoning_effort='high')
        with self.assertRaises(ValueError):
            post('concept-review')
        code,job=post('concept-review',confirmation=plan['confirmation'])
        self.assertEqual(code,202)
        self.assertEqual(job['total'],1)
