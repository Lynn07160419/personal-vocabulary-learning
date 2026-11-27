export const basePath=process.env.NEXT_PUBLIC_BASE_PATH||'';
export const appPath=(path:string)=>basePath+path;
export async function appFetch(path:string,init?:RequestInit){const response=await fetch(appPath(path),init);if(response.status===401&&typeof window!=='undefined'){const next=location.pathname+location.search;location.assign(appPath('/login')+'?next='+encodeURIComponent(next));}return response;}
