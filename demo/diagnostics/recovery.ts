export async function reopenDiagnostic(instance: {state:string; reset():boolean; close():boolean; open():Promise<boolean>}) {
  if(instance.state==='destroyed')throw new Error('Instance disposed — reload the page');
  if(instance.state==='error'&&!instance.reset())throw new Error('Recovery unavailable; restore context or reload');
  if(instance.state==='result')instance.close();
  return instance.open();
}
export function acceptFrameMeasurement(report:Record<string,unknown>,value:unknown) {
  delete report['frameError'];report['activeFrames']=value;
}
