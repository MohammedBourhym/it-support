import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';


export interface ChatResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})


export class AgentService {

  private readonly API_URL="http://localhost:4004/api/agent"


 chat(message:string):Observable<ChatResponse>{

  return new Observable(observer=>{
    const eventSource=new EventSource(`${this.API_URL}/chat?message=${encodeURIComponent(message)}` )

    eventSource.onmessage=(event)=>{
      const data:ChatResponse=JSON.parse(event.data)
      observer.next(data)
    }

    eventSource.onerror=(err)=>{
      observer.error(err);
      eventSource.close();
    }

    return ()=>eventSource.close()
  })
 }
  
}
