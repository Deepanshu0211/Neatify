import {useWorld} from "./world";
import {command,desktop} from "./workspace";
import {save} from "@tauri-apps/plugin-dialog";
export async function shareCard(scene:HTMLElement,world:ReturnType<typeof useWorld>,minutes:number,streak:number,clock:string,copy=false){
  const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=900;const ctx=canvas.getContext("2d");if(!ctx)throw Error("Image export is unavailable.");
  ctx.fillStyle="#e9dec2";ctx.fillRect(0,0,1200,900);ctx.fillStyle="#514b3b";ctx.font="bold 32px monospace";ctx.fillText("NEATIFY / MY LITTLE CORNER",64,76);
  const svg=scene.querySelector("svg");if(!svg)throw Error("Open a focus scene before exporting.");
  const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml"}),url=URL.createObjectURL(blob);
  try{const img=new Image();img.src=url;await img.decode();ctx.drawImage(img,64,114,1072,491);}finally{URL.revokeObjectURL(url);}
  if(world.scene!=="minimal"){const mascot=new Image();mascot.src="/mascot/sitting-eye-open.png";await mascot.decode();ctx.imageSmoothingEnabled=false;ctx.filter=world.outfit==="rose"?"hue-rotate(290deg)":world.outfit==="blue"?"hue-rotate(75deg)":"none";ctx.drawImage(mascot,world.position==="left"?320:780,400,160,160);ctx.filter="none";}
  ctx.font="bold 70px monospace";ctx.fillText(clock,64,715);ctx.font="24px monospace";ctx.fillText(`${Math.round(minutes)} focus minutes today · ${streak} day streak`,64,779);ctx.font="20px monospace";ctx.fillText("A little space for what matters.",64,838);
  const png=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("Could not create image.")),"image/png"));
  if(copy){if(!navigator.clipboard?.write||typeof ClipboardItem==="undefined")throw Error("Image clipboard unavailable. Use Export PNG instead.");await navigator.clipboard.write([new ClipboardItem({"image/png":png})]);return "Image copied.";}
  if(desktop){const path=await save({defaultPath:"my-neatify-corner.png",filters:[{name:"PNG image",extensions:["png"]}]});if(!path)return "Export cancelled.";await command("save_setup_image",{path,bytes:Array.from(new Uint8Array(await png.arrayBuffer()))});}
  else{const download=URL.createObjectURL(png),a=document.createElement("a");a.href=download;a.download="my-neatify-corner.png";a.click();setTimeout(()=>URL.revokeObjectURL(download),1000);}
  return "Your corner is exported.";
}
