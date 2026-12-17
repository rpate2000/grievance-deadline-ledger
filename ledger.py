"""Deterministic synthetic complaint-event pipeline, using elapsed hours."""
import argparse, collections, json, pathlib
import numpy as np

SEED=81272
N=1_200_000
EVENTS=('opened','assigned','evidence_requested','routed','evidence_received','resolved')
def batch(rng,n,offset):
    ids=np.arange(offset,offset+n)
    region=rng.integers(0,3,n)
    kind=rng.integers(0,3,n)
    created=rng.integers(0,24*180,n)
    assigned=created+1+rng.integers(0,5,n)
    requested=assigned+1+rng.integers(0,18,n)
    routed=requested+1+rng.integers(0,24,n)
    received=routed+1+rng.integers(0,45,n)
    resolved=received+1+rng.integers(0,64,n)+kind*8+region*5
    owner0=rng.integers(0,24,n)
    owner1=(owner0+rng.integers(1,24,n))%24
    event_hours=np.column_stack((created,assigned,requested,routed,received,resolved))
    owners=np.column_stack((np.full(n,-1),owner0,owner0,owner1,owner1,owner1))
    eligible=rng.integers(0,2,n)
    return ids,region,kind,event_hours,owners,eligible

def run(n=N, csv=None):
    rng=np.random.default_rng(SEED)
    counts=collections.Counter()
    checks=collections.Counter()
    writer=None
    if csv:
        import csv as mod
        writer=mod.writer(csv)
        writer.writerow(['case_id','event_sequence','event','elapsed_hour','owner','region','kind','pause_evidence'])
    for start in range(0,n,20_000):
        ids,region,kind,t,owner,e=batch(rng,min(n-start,20_000),start)
        assert len(np.unique(ids))==len(ids)
        assert np.all(np.diff(t,axis=1)>0)
        assert np.all((owner[:,1]!=owner[:,3])&(owner[:,0]==-1))
        age=t[:,5]-t[:,0]
        pause=t[:,4]-t[:,2]
        route=t[:,3]-t[:,0]
        key=np.column_stack((region,kind,t[:,0]//(24*60),e,age,pause,route))
        assert np.all((age>pause)&(age>route)&(route>0))
        checks['events']+=t.size
        checks['cases']+=len(ids)
        checks['elapsed_hour_checksum']+=int(t.sum())
        checks['routing_clock_reset_false_pass_72h']+=int(np.count_nonzero((age>72)&(age-route<=72)))
        checks['no_pause_late_72h']+=int(np.count_nonzero(age>72))
        checks['evidence_pause_late_72h_cap24']+=int(np.count_nonzero(age-e*np.minimum(pause,24)>72))
        # One deterministic stratum (~1%) for responsive browser exploration.
        k,c=np.unique(key[ids%100==0],axis=0,return_counts=True)
        for row,total in zip(k,c): counts[tuple(map(int,row))]+=int(total)
        if writer:
            for i,case in enumerate(ids):
                writer.writerows((case,j,event,int(t[i,j]),int(owner[i,j]),int(region[i]),int(kind[i]),int(e[i])) for j,event in enumerate(EVENTS))
    assert checks['events']==6*n and sum(counts.values())==(n+99)//100
    return dict(checks),[list(k)+[c] for k,c in sorted(counts.items())]

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--csv',help='optional full event output')
    a=p.parse_args()
    if a.csv:
        with open(a.csv,'w',newline='') as f: audit,rows=run(csv=f)
    else: audit,rows=run()
    pathlib.Path('docs/rows.js').write_text('const rows='+json.dumps(rows,separators=(',',':'))+';\n')
    pathlib.Path('audit.json').write_text(json.dumps(audit,indent=2)+'\n')
    print(audit)
