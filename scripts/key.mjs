import sharp from "sharp";
for (const n of ["hoodie","tshirt"]) {
  const { data, info } = await sharp(`public/raw/${n}.jpg`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for (let i=0;i<data.length;i+=4){
    const r=data[i],g=data[i+1],b=data[i+2];
    const d=g-Math.max(r,b);
    let a=1;
    if(d>40) a=Math.max(0,1-(d-40)/90);
    if(d>20){ data[i+1]=Math.min(g,Math.max(r,b)+6); }
    data[i+3]=Math.round(a*255);
  }
  await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).resize(1000).png({compressionLevel:9}).toFile(`public/products/${n}.png`);
  console.log(n,"ok");
}
