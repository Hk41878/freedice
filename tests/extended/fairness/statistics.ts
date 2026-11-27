export function chi(counts:number[],expected:number[],df:number){
 const statistic=counts.reduce((sum,n,i)=>sum+(n-expected[i]!)**2/expected[i]!,0);
 // Regularized upper incomplete gamma, series below a+1, continued fraction otherwise.
 const a=df/2,x=statistic/2;
 const logGamma=(z:number):number=>{const c=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);z--;let v=.99999999999980993;c.forEach((n,i)=>v+=n/(z+i+1));const t=z+7.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(v);};
 let p=1;
 if(x>0){const scale=Math.exp(-x+a*Math.log(x)-logGamma(a));if(x<a+1){let term=1/a,sum=term;for(let n=1;n<1000;n++){term*=x/(a+n);sum+=term;if(Math.abs(term)<Math.abs(sum)*1e-14)break;}p=1-sum*scale;}else{let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<1000;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const delta=d*c;h*=delta;if(Math.abs(delta-1)<1e-14)break;}p=h*scale;}}
 return {statistic,df,p:Math.max(0,Math.min(1,p)),adequate:expected.every(n=>n>=5),effectW:Math.sqrt(statistic/counts.reduce((a,b)=>a+b,0))};
}
export function contingency(matrix:number[][]){const rows=matrix.map(row=>row.reduce((a,b)=>a+b,0)),cols=matrix[0]!.map((_,i)=>matrix.reduce((sum,row)=>sum+row[i]!,0)),n=rows.reduce((a,b)=>a+b,0);const test=chi(matrix.flat(),rows.flatMap(r=>cols.map(c=>r*c/n)),(rows.length-1)*(cols.length-1));return {...test,cramersV:test.effectW/Math.sqrt(Math.min(rows.length-1,cols.length-1))};}
export function intervals(counts:number[]){const n=counts.reduce((a,b)=>a+b,0),z=1.95996398454;return counts.map(count=>{const p=count/n,den=1+z*z/n,center=(p+z*z/(2*n))/den,half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den;return {count,proportion:p,lower:center-half,upper:center+half};});}
