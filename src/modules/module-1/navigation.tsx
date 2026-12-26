import { createContext, useContext, useEffect, useSyncExternalStore, type ComponentProps, type ReactNode } from 'react';

// Keep the shared shell's two-segment hash. Only the current lesson uses the query.
const Route = createContext('/modules/1/introduction');
const prefix='/modules/1/';
export function labHref(to:string) {
  const [path,query]=to.split('?');
  const [topic,folder,id]=path.slice(prefix.length).split('/');
  const search=new URLSearchParams(query);
  if(folder) search.set('lesson',[topic,folder,id].filter(Boolean).join('/'));
  return (search.size?'?'+search.toString():'')+'#/module-1/'+topic;
}
export function labPath(url:string) {
  const {hash,searchParams}=new URL(url,'https://lab.local/');
  const topic=hash.split('/')[2] || 'introduction';
  const lesson=searchParams.get('lesson');
  if(lesson?.startsWith(topic+'/'))return prefix+lesson;
  return prefix+topic+(topic==='introduction' && searchParams.has('section')?'?'+searchParams.toString():'');
}
function subscribe(update:()=>void){
  window.addEventListener('hashchange',update);
  window.addEventListener('popstate',update);
  return ()=>{window.removeEventListener('hashchange',update);window.removeEventListener('popstate',update)};
}
export function LabNavigation({topic,children}:{topic:string;children:ReactNode}){
  const url=useSyncExternalStore(subscribe,()=>window.location.href,()=>labHref(prefix+topic));
  const path=labPath(url);
  return <Route.Provider value={path.split(/[/?]/)[3]===topic?path:prefix+topic}>{children}</Route.Provider>;
}
export function StaticRouter({location,children}:{location:string;children:ReactNode}){
  return <Route.Provider value={location.startsWith('#')||location.startsWith('?')?labPath(location):location}>{children}</Route.Provider>;
}
export const usePath=()=>useContext(Route);
export function useParams():{folder?:string;questionId?:string}{
  const [folder,questionId]=usePath().split('?')[0].slice(prefix.length).split('/').slice(1);
  return {folder,questionId};
}
export const useSearchParams=()=>[new URLSearchParams(usePath().split('?')[1])] as const;
export function useLocation(){return {state:typeof window==='undefined'?null:window.history.state?.moduleOne}}
function navigate(to:string|number,options?:{replace?:boolean;state?:unknown}){
  if(typeof to==='number')return history.go(to);
  history[options?.replace?'replaceState':'pushState']({moduleOne:options?.state},'',location.pathname+labHref(to));
  window.dispatchEvent(new Event('hashchange'));
}
export const useNavigate=()=>navigate;
export function Navigate({to,replace}:{to:string;replace?:boolean}){
  useEffect(()=>navigate(to,{replace}),[to,replace]);
  return null;
}
type LinkProps=Omit<ComponentProps<'a'>,'href'> & {to:string;state?:unknown};
export function Link({to,state,...props}:LinkProps){
  const path=usePath();
  const target=to.startsWith('?')?path.split('?')[0]+to:to;
  const href=labHref(target);
  return <a {...props} href={typeof window==='undefined'?href:location.pathname+href} onClick={event=>{
    if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    navigate(target,{state});
  }}/>;
}
export function NavLink(props:LinkProps){
  const path=usePath().split('?')[0];
  return <Link {...props} aria-current={path===props.to||path.startsWith(props.to+'/')?'page':undefined}/>;
}
