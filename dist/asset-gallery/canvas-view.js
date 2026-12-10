/* A small CPU preview for browsers where a WebGL context is unavailable.
   Geometry, bones, variant visibility and the animation mixer are shared with the GPU viewer. */
function createCanvasModelRenderer(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw new Error('2D canvas unavailable');
  const T=THREE;
  const point=new T.Vector3(), sun=new T.Vector3(-.45,.8,.56).normalize();
  const pixelRatio=Math.min(1.35,window.devicePixelRatio||1);
  const meshCache=new WeakMap();
  function meshData(mesh) {
    if(meshCache.has(mesh))return meshCache.get(mesh);
    const {position,color}=mesh.geometry.attributes,indices=mesh.geometry.index.array;
    const data={world:new Float32Array(position.count*3),screen:new Float32Array(position.count*3),faces:[]};
    const max=color.normalized&&color.array instanceof Uint8Array?255:1;
    for(let k=0;k<indices.length;k+=3) {
      const a=indices[k],b=indices[k+1],c=indices[k+2];
      const rgb=[0,1,2].map(ch=>{
        const avg=(color.array[a*color.itemSize+ch]+color.array[b*color.itemSize+ch]+color.array[c*color.itemSize+ch])/(3*max);
        return 255*(avg<=.0031308?12.92*avg:1.055*Math.pow(avg,1/2.4)-.055);
      });
      data.faces.push({a:3*a,b:3*b,c:3*c,rgb,screen:data.screen,depth:0,shade:1});
    }
    meshCache.set(mesh,data);return data;
  }
  function render(scene,camera) {
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const w=canvas.width,h=canvas.height,faces=[];
    ctx.fillStyle='#293c46';ctx.fillRect(0,0,w,h);
    scene.traverseVisible(mesh=>{
      if(!mesh.isMesh)return;
      const data=meshData(mesh), world=data.world, screen=data.screen, positions=mesh.geometry.attributes.position;
      for(let i=0;i<positions.count;i++){
        if(mesh.isSkinnedMesh)mesh.boneTransform(i,point);
        else point.fromBufferAttribute(positions,i);
        point.applyMatrix4(mesh.matrixWorld).toArray(world,i*3);
        point.applyMatrix4(camera.matrixWorldInverse);
        const depth=-point.z;point.applyMatrix4(camera.projectionMatrix);
        screen[i*3]=(point.x+1)*w/2;screen[i*3+1]=(1-point.y)*h/2;screen[i*3+2]=depth;
      }
      for(const f of data.faces){
        const {a,b,c}=f, za=screen[a+2],zb=screen[b+2],zc=screen[c+2];
        if(Math.min(za,zb,zc)<=camera.near || Math.min(za,zb,zc)>camera.far)continue;
        const ux=world[b]-world[a],uy=world[b+1]-world[a+1],uz=world[b+2]-world[a+2];
        const vx=world[c]-world[a],vy=world[c+1]-world[a+1],vz=world[c+2]-world[a+2];
        const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
        const length=Math.hypot(nx,ny,nz);if(!length)continue;
        f.shade=.7+.3*Math.abs((sun.x*nx+sun.y*ny+sun.z*nz)/length);
        f.depth=(za+zb+zc)/3;faces.push(f);
      }
    });
    faces.sort((a,b)=>b.depth-a.depth);
    for(const {screen:p,a,b,c,rgb,shade} of faces){
      ctx.beginPath();ctx.moveTo(p[a],p[a+1]);ctx.lineTo(p[b],p[b+1]);ctx.lineTo(p[c],p[c+1]);ctx.closePath();
      ctx.fillStyle='rgb('+rgb.map(v=>Math.round(v*shade)).join(',')+')';ctx.fill();
    }
  }
  return {software:true,getPixelRatio:()=>pixelRatio,setSize(w,h){canvas.width=Math.floor(w*pixelRatio);canvas.height=Math.floor(h*pixelRatio);},render};
}
