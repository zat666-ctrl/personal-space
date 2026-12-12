// A seeded panorama. Only the translucent curtains move, using CSS transforms.
function paintAurora(scene, lights) {
    let seed = 493;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const width = 2400, height = 640, horizon = 493;
    for (const layer of [scene, lights]) {
        layer.width = width;
        layer.height = height;
    }
    const sky = scene.getContext('2d'), glow = lights.getContext('2d');
    function wash(ctx, gradient, colors) {
        colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    }
    wash(sky, sky.createLinearGradient(0,0,0,horizon),
        ['#080f2e','#181d55','#303582','#755cbd','#ffa2b8']);
    wash(sky, sky.createRadialGradient(1810,450,0,1810,450,850),
        ['#ffd6b3','#ff8ccd55','#f68bff00']);
    for (let i=0; i<1400; i++) {
        const x=random()*width, y=random()*415, r=random()**5*2+.4;
        sky.fillStyle='rgba(236,248,255,'+random()+')';
        sky.fillRect(x,y,r,r);
        if (r>2.3) {
            sky.fillRect(x+1,y-5,.8,12);
            sky.fillRect(x-5,y+1,12,.8);
        }
    }
    // Vertical rays with a gently folded lower edge.
    for (let band=0; band<3; band++) {
        const color=['95,255,232','124,134,255','208,118,255'][band];
        for (let x=0;x<width;x++) {
            const t=x/width, phase=t*8+band*.85;
            const y=145+band*54+99*Math.sin(phase-1)+40*Math.cos(phase*2.2)+13*Math.sin(phase*5);
            const strength=(.48+.26*Math.sin(phase*3)+.13*Math.sin(x*.042)+random()*.13);
            const grad=glow.createLinearGradient(0,y-350,0,y+68);
            for (const [pos,a] of [[0,0],[.48,.24],[.78,.72],[.84,.81],[.9,.3],[1,0]])
                grad.addColorStop(pos,'rgba('+color+','+a*strength+')');
            glow.fillStyle=grad;
            glow.fillRect(x,y-350,1,418);
        }
    }
    const moon=sky.createRadialGradient(1840,204,24,1840,204,120);
    wash(sky,moon,['#ffe9ec80','#ffe8ff00']);
    sky.fillStyle='#fff5ef';
    sky.beginPath(); sky.arc(1840,204,35,0,Math.PI*2); sky.fill();
    for (let n=0;n<4;n++) {
        let jitter=0;
        sky.beginPath(); sky.moveTo(0,horizon);
        for (let x=0;x<=width;x++) {
            const d=Math.abs(x-1810);
            jitter=jitter*.965+(random()-.5)*5;
            const y=344+n*47-Math.min(d/5,111)*(1-n*.07)
                +Math.sin(x*.012+n*2)*36+Math.sin(x*.034+n)*9+jitter;
            sky.lineTo(x,Math.min(horizon,y+75*Math.exp(-d*d/60000)));
        }
        sky.lineTo(width,horizon);
        sky.fillStyle=['#6358a4','#403f83','#24285b','#101838'][n];
        sky.fill();
    }
    sky.save();
    sky.translate(0,horizon*2);
    sky.scale(1,-1);
    sky.drawImage(scene,0,0,width,horizon,0,0,width,horizon);
    sky.restore();
    sky.fillStyle='#181b5266';
    sky.fillRect(0,horizon,width,height);
    for (let i=0;i<3800;i++) {
        const y=random()*145;
        sky.fillStyle=i%6?'#bdcaff26':'#ffe2ce90';
        sky.fillRect(i%6?random()*width:1810+(random()-.5)*(75+y),horizon+y,random()*40,random()*2);
    }
    // Silhouettes of pine trees on the near shore.
    for (let x=0;x<width;x+=3) {
        const base=652-195*Math.max(0,(x-2070)/330)**1.3-90*Math.max(0,(1250-x)/500);
        const h=10+random()**3*105;
        sky.fillStyle='#090f29';
        sky.fillRect(x,base,4,640-base);
        for(let j=0;j<22;j++) {
            const w=(j+1)*h*(.003+random()*.006);
            sky.fillRect(x-w,base-h+j*h/22,w*2,h/19);
        }
    }
}
