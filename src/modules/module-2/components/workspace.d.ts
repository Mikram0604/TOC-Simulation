export interface Timeline {index:number; total:number; playing:boolean}
export interface StudioApi {
  seek(index:number, keepPlaying?:boolean):void
  toggle():void
  setActive(active:boolean):void
  destroy():void
}
export function mountStudio(host:HTMLElement, initialTopic:0|1|2|3|4, publish:(timeline:Timeline)=>void): StudioApi
