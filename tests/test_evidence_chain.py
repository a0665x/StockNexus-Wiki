"""BDD: traceable reporting is distinct from truth; changes invalidate dependents."""
import tempfile
import json
import unittest
from news_atlas.wiki.store import WikiStore, encode


class EvidenceChainTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.store=WikiStore(self.tmp.name,'PROJECT:TEST',fixture=True)
        with self.store.connection() as db:
            db.execute('INSERT INTO versions VALUES (1,?,?,?)',('2026-01-02T00:00:00+00:00','fixture','fixture'))
            a={'revision_id':'a','id':'source','title':'Company reports revenue 100','summary':'Company reports revenue 100','published_at':'2026-01-01T00:00:00+00:00','provider':'google','url':'https://example.test/a'}
            db.execute('INSERT INTO articles VALUES (?,?,?,?)',('a','google:source','2026-01-02T00:00:00+00:00',encode(a)))
            for ident,kind in [('c','Claim'),('t','Thesis'),('u','Thesis')]:
                n={'id':ident,'kind':kind,'title':a['title'],'summary':a['summary'],'scope':'revenue Q1','citations':[{'article_revision_id':'a','field':'summary','start':0,'end':27,'quote':a['summary']}],
                   'assessment':{'evidence':'insufficient','rationale':'Future price impact is not verified'},'opinion_metadata':{'claim_type':'reported_claim' if kind=='Claim' else 'inference','horizon':'Q1','conditions':['Reported number is accurate']}}
                db.execute('INSERT INTO nodes VALUES (?,?,?,?)',(ident,kind,1,encode(n)))
            for source,target in [('t','c'),('u','t')]:self.edge(db,source,target,'DEPENDS_ON')

    def edge(self,db,source,target,kind):
        ident=source+target+kind
        db.execute('INSERT INTO edges VALUES (?,?,?,?,?)',(ident,source,target,1,encode({'stable_id':ident,'source':{'stable_id':source,'revision_id':source},'target':{'stable_id':target,'revision_id':target},'relation_type':kind,'available_at':'2026-01-02T00:00:00+00:00'})))

    def chains(self,cutoff=None):
        from news_atlas.wiki.grounding import load
        with self.store.connection() as db:return load(db,as_of=cutoff)

    def test_verified_quote_does_not_upgrade_legacy_assessment(self):
        c=self.chains()['c']
        self.assertEqual(c['citation_status'],'verified')
        self.assertEqual(c['support'],'insufficient')
        self.assertEqual(c['debate_use'],'source_only')
        self.assertEqual(c['applicable_period'],'Q1')

    def test_correction_marks_transitive_dependents_but_preserves_past(self):
        before=self.chains('2026-01-03T00:00:00+00:00')
        with self.store.connection() as db:
            a={'revision_id':'b','id':'source','provider':'google','published_at':'2026-01-01T00:00:00+00:00','summary':'Corrected revenue 70'}
            db.execute('INSERT INTO articles VALUES (?,?,?,?)',('b','google:source','2026-01-04T00:00:00+00:00',encode(a)))
        current=self.chains()
        self.assertEqual([current[i]['status'] for i in ['c','t','u']],['needs_review']*3)
        self.assertEqual(self.chains('2026-01-03T00:00:00+00:00'),before)

    def test_newer_different_period_does_not_replace_old_fact(self):
        with self.store.connection() as db:
            db.execute('INSERT INTO articles VALUES (?,?,?,?)',('b','google:other','2026-01-04T00:00:00+00:00',encode({'revision_id':'b','id':'other','provider':'google','published_at':'2026-01-04T00:00:00+00:00','summary':'Q2 revenue 70'})))
        self.assertEqual(self.chains()['c']['status'],'current')

    def test_all_chunks_of_current_document_revision_remain_usable(self):
        with self.store.connection() as db:
            a=json.loads(db.execute('SELECT payload FROM articles').fetchone()[0])
            a['document']={'revision':1,'offset':0}
            db.execute('UPDATE articles SET payload=?',(encode(a),))
            b={**a,'revision_id':'b','document':{'revision':1,'offset':4000}}
            db.execute('INSERT INTO articles VALUES (?,?,?,?)',('b','google:source','2026-01-02T00:00:01+00:00',encode(b)))
        self.assertEqual(self.chains()['c']['status'],'current')

    def test_live_project_membership_invalidates_indirect_l2_premises(self):
        from news_atlas.wiki.research import Research
        with self.store.connection() as db:
            a=json.loads(db.execute('SELECT payload FROM articles').fetchone()[0])
            b={**a,'revision_id':'b','id':'other'}
            db.execute('INSERT INTO articles VALUES (?,?,?,?)',('b','google:other','2026-01-02T00:00:01+00:00',encode(b)))
            for ident in ('t','u'):
                n=json.loads(db.execute('SELECT payload FROM nodes WHERE id=?',(ident,)).fetchone()[0])
                n['citations'][0]['article_revision_id']='b'
                db.execute('UPDATE nodes SET payload=? WHERE id=?',(encode(n),ident))
            from news_atlas.wiki.grounding import record_membership
            record_membership(db,['a','b'],'2026-01-02T00:00:02+00:00')
            record_membership(db,['b'],'2026-01-04T00:00:00+00:00')
        live=Research(self.store).prepare({'query':'overview'})[1]
        self.assertEqual(live['opinions'],[])
        self.assertEqual(live['manifest']['excluded']['dependency_review'],2)
        historical=Research(self.store).prepare({'query':'overview','as_of':'2026-01-03T00:00:00+00:00'})[1]
        self.assertTrue(historical['opinions'])
        after=Research(self.store).prepare({'query':'overview','as_of':'2026-01-05T00:00:00+00:00'})[1]
        self.assertEqual(after['opinions'],[])
        self.assertEqual(after['manifest']['excluded']['dependency_review'],2)

    def test_explicit_update_marks_old_and_dependency_chain(self):
        from news_atlas.wiki.research import Research
        research=Research(self.store)
        query={'query':'overview','as_of':'2026-01-05T00:00:00+00:00'}
        self.assertTrue(research.prepare(query)[1]['opinions'])
        with self.store.connection() as db:
            db.execute("INSERT INTO nodes VALUES ('new','Claim',1,?)",(encode({'id':'new','kind':'Claim','citations':[]}),))
            self.edge(db,'new','c','UPDATES')
        c=self.chains()
        self.assertEqual(c['c']['status'],'superseded')
        self.assertEqual(c['u']['status'],'needs_review')
        self.assertIn('c',c['t']['review_causes'])
        bundle=research.prepare(query)[1]
        self.assertEqual(bundle['opinions'],[])
        self.assertEqual(bundle['manifest']['excluded']['dependency_review'],2)

    def test_official_project_removal_keeps_historical_opinions(self):
        from news_atlas.project_compile import prune
        from news_atlas.wiki.grounding import record_membership
        from news_atlas.wiki.research import Research
        with self.store.connection() as db:
            record_membership(db,['a'],'2026-01-02T00:00:00+00:00')
        at='2026-01-03T00:00:00+00:00'
        before=self.chains(at)
        prune(self.store,[],known_at='2026-01-04T00:00:00+00:00')
        self.assertEqual(self.chains(at),before)
        self.assertEqual(self.store.graph()['nodes'],[])
        self.assertEqual({n['id'] for n in self.store.graph(as_of=at)['nodes']},{'c','t','u'})
        self.assertTrue(Research(self.store).prepare({'query':'overview','as_of':at})[1]['opinions'])
        self.assertFalse(Research(self.store).prepare({'query':'overview'})[1]['opinions'])
        from news_atlas.wiki.classifier import enqueue
        self.assertEqual(enqueue(self.store,'fixture','low')['pending'],0)

    def test_removed_project_original_is_not_citable_related_context(self):
        from news_atlas.project_compile import prune
        with self.store.connection() as db:
            a=json.loads(db.execute('SELECT payload FROM articles').fetchone()[0])
            db.execute('INSERT INTO nodes VALUES (?,?,?,?)',('a','ArticleRevision',1,encode({**a,'id':'a','kind':'ArticleRevision'})))
        prune(self.store,[])
        b={**a,'id':'new-source','revision_id':'b'}
        self.assertEqual(self.store.context(b),[])

    def test_future_publication_is_not_background_evidence(self):
        from news_atlas.wiki.research import Research
        with self.store.connection() as db:
            a=__import__('json').loads(db.execute('SELECT payload FROM articles').fetchone()[0])
            a['published_at']='2026-02-01T00:00:00+00:00'
            db.execute('UPDATE articles SET payload=?',(encode(a),))
        b=Research(self.store).prepare({'query':'overview','as_of':'2026-01-05T00:00:00+00:00','include_background':True})[1]
        self.assertEqual(b['opinions'],[])

    def test_conflict_is_retained_and_dependency_cycle_terminates(self):
        with self.store.connection() as db:
            self.edge(db,'c','t','CONTRADICTS');self.edge(db,'t','u','DEPENDS_ON')
        c=self.chains()
        self.assertEqual(c['c']['status'],'disputed')
        self.assertIn('t',c['c']['conflicts'])
        self.assertEqual(c['u']['status'],'needs_review')


if __name__=='__main__':unittest.main()
