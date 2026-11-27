import { expect, test, vi } from 'vitest';
import { createResultPresentation } from '../../demo/resultPresentation';

test('demo presents physical values, counts to total and cleans Continue safely', () => {
  const button = new EventTarget();
  const total = { textContent: '', setAttribute: vi.fn() };
  const values = { textContent: '' };
  const panel = { hidden: false, dataset: {} as Record<string, string>, querySelector: (selector: string) => selector === 'button' ? button : selector === '[data-total]' ? total : values };
  const proceed = vi.fn();
  const presenter = createResultPresentation(panel as unknown as HTMLElement, proceed);
  expect(panel.hidden).toBe(true);
  presenter.show({ id: 'physical-roll', values: [4, 6], total: 10 });
  expect(values.textContent).toContain('4'); expect(values.textContent).toContain('6');
  expect(total.textContent).toBe('0'); expect(panel.dataset['rollId']).toBe('physical-roll');
  presenter.advance(225); expect(Number(total.textContent)).toBeGreaterThan(0); expect(Number(total.textContent)).toBeLessThan(10);
  presenter.advance(225); expect(total.textContent).toBe('10');
  button.dispatchEvent(new Event('click')); button.dispatchEvent(new Event('click'));
  expect(proceed).toHaveBeenCalledTimes(1);
  presenter.reset(); expect(panel.hidden).toBe(true); expect(panel.dataset['rollId']).toBeUndefined();
  presenter.dispose(); button.dispatchEvent(new Event('click')); presenter.show({ id: 'late', values: [1, 1], total: 2 });
  expect(proceed).toHaveBeenCalledTimes(1); expect(panel.hidden).toBe(true);
});

test('reduced-motion results announce once, ignore duplicate display and focus Continue',()=>{
  const button=Object.assign(new EventTarget(),{focus:vi.fn()});
  const total={textContent:'',setAttribute:vi.fn()},values={textContent:''},announcement={textContent:''};
  const panel={hidden:true,dataset:{},querySelector:(s:string)=>s==='button'?button:s==='[data-total]'?total:s==='[data-values]'?values:announcement};
  const proceed=vi.fn(),p=createResultPresentation(panel as unknown as HTMLElement,proceed,()=>true);
  const result={id:'valid',values:[6,6] as const,total:12};p.show(result);
  expect(total.textContent).toBe('12');expect(announcement.textContent).toContain('12');expect(button.focus).toHaveBeenCalledTimes(1);
  p.show(result);expect(button.focus).toHaveBeenCalledTimes(1);
  button.dispatchEvent(new Event('click'));button.dispatchEvent(new Event('click'));expect(proceed).toHaveBeenCalledTimes(1);
  p.reset();p.show(result);expect(panel.hidden).toBe(true);p.dispose();
});
