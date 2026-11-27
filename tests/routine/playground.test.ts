import { describe, it, expect } from 'vitest';
import { FreeDice } from '../../src/index';
import { configurationFrom, groups, validateDraft } from '../../demo/playground/settings';
function defaults(){const dice=new FreeDice();const values:Record<string,unknown>={...dice.config,saveFaces:false,storageKey:'playground:local'};for(const [key,value]of Object.entries(dice.config.physics))values[`physics.${key}`]=value;dice.destroy();return values;}
describe('playground public configuration',()=>{
 it('round-trips defaults and nested physics without experiments',()=>{const draft=configurationFrom(defaults());expect(()=>validateDraft(draft)).not.toThrow();expect(draft.physics?.massGrams).toBe(5);expect(Object.keys(draft)).not.toContain('experimentalDemoProfile');expect(groups.flatMap(g=>g.fields).some(f=>f.key.includes('durationProfile'))).toBe(false);});
 it('reports cross-field safety failures without changing an independent instance',()=>{const dice=new FreeDice();const values=defaults();values['physics.massGrams']=1;values['physics.gravity']=1;expect(()=>validateDraft(configurationFrom(values))).toThrow(/Unsafe/);expect(dice.config.physics.massGrams).toBe(5);dice.destroy();});
 it('validates scoped persistence and rejects empty or invalid text/numbers',()=>{const values=defaults();values.saveFaces=true;values.storageKey='playground:device';expect(configurationFrom(values).persistence).toEqual({key:'playground:device'});values.storageKey='';expect(()=>validateDraft(configurationFrom(values))).toThrow();values.saveFaces=false;values.diceSizeMm=NaN;expect(()=>validateDraft(configurationFrom(values))).toThrow();});
});
