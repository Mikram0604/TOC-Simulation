export interface Timeline {index:number; total:number; playing:boolean}
export interface StudioApi {
  seek(index:number, keepPlaying?:boolean):void
  toggle():void
  destroy():void
}
export function mountStudio(host:HTMLElement, initialTopic:number, publish:(timeline:Timeline)=>void): StudioApi
