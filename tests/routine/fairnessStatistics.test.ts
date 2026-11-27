import {test,expect} from 'vitest';
import {chi,contingency,intervals} from '../extended/fairness/statistics';
test('chi-square survival matches df2 analytic tail and reference df5 critical point',()=>{expect(chi([20,10,0],[10,10,10],2).p).toBeCloseTo(Math.exp(-10),10);expect(chi([Math.sqrt(11.0704977)+1],[1],5).p).toBeCloseTo(.05,7);});
test('independent contingency and Wilson uncertainty',()=>{expect(contingency([[10,10],[10,10]]).p).toBe(1);const interval=intervals([50,50])[0]!;expect(interval.lower).toBeCloseTo(.40383,4);expect(interval.upper).toBeCloseTo(.59617,4);expect(chi([1,1],[1,1],1).adequate).toBe(false);});
