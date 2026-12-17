import unittest
from ledger import run
class Audit(unittest.TestCase):
 def test_full_scope(self):
  summary,rows=run()
  self.assertEqual(summary['events'],7_200_000)
  self.assertEqual(summary['cases'],1_200_000)
  self.assertEqual(summary['elapsed_hour_checksum'],15_775_397_158)
  self.assertLess(summary['evidence_pause_late_72h_cap24'],summary['no_pause_late_72h'])
  self.assertEqual(sum(x[-1] for x in rows),12_000)
 def test_deterministic(self):
  self.assertEqual(run(10_001),run(10_001))
 def test_export_event_order(self):
  import io,csv
  f=io.StringIO();run(2,f)
  r=list(csv.DictReader(io.StringIO(f.getvalue())))
  self.assertEqual(len(r),12)
  self.assertEqual([int(x['event_sequence']) for x in r[:6]],list(range(6)))
  self.assertNotEqual(r[2]['owner'],r[3]['owner'])
  self.assertEqual(r[3]['owner'],r[5]['owner'])
