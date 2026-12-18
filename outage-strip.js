// Home Assistant Lovelace. type: custom:outage-strip, entity: calendar.…_outage_schedule
const fmt = new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Kyiv",hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});
function parts(t){
  const p=Object.fromEntries(fmt.formatToParts(t).map(x=>[x.type,x.value]));
  return {date:Date.UTC(+p.year,+p.month-1,+p.day),time:p.hour+":"+p.minute,minutes:+p.hour*60 + Number(p.minute)};
}
function midnight(date){
  const t=date-3600000;
  return t-parts(t).minutes*60000;
}
function duration(ms){
  const m=Math.round(ms/60000);
  return [m>=60?Math.floor(m/60)+" ч":"",m%60?m%60+" мин":""].filter(Boolean).join(" ")||"0 мин";
}
// Address-level reports are independent of the group's calendar.
function emergencyReport(hass, cfg, now){
  const match=cfg.entity.match(/^calendar\.(.+)_(?:outage_schedule|last_known_schedule_view_only)$/);
  const prefix=match ? "sensor."+match[1]+"_" : "";
  const get=(option,suffix)=>hass.states[cfg[option] || (prefix && prefix+suffix)]?.state;
  if(get("status_entity","outage_status")!=="emergency")return null;
  const start=Date.parse(get("start_entity","outage_start"));
  const end=Date.parse(get("end_entity","outage_end"));
  const today=parts(now).date;
  const stamp=t=>{
    const p=parts(t);
    if(p.date===today)return p.time;
    const d=new Date(p.date);
    return String(d.getUTCDate()).padStart(2,"0")+"."+String(d.getUTCMonth()+1).padStart(2,"0")+" "+p.time;
  };
  const hasStart=Number.isFinite(start)&&start<=now;
  const validEnd=Number.isFinite(end)&&(!hasStart||end>start);
  let label="Срок неизвестен";
  if(validEnd)label=end>now?"Ориентир ≈ "+stamp(end):"Срок истёк · "+stamp(end);
  return {label,startLabel:hasStart?stamp(start):null,from:hasStart?start:null,to:validEnd&&end>now?end:now};
}
class OutageStrip extends HTMLElement {
  static getConfigElement(){return document.createElement("outage-strip-editor")}
  static getStubConfig(hass){
    const ids=Object.keys(hass?.states||{}).filter(id=>id.startsWith("calendar."));
    return {entity:ids.find(id=>id.endsWith("_outage_schedule")&&!id.includes("_possible_"))||ids[0]||"calendar.outages"};
  }
  constructor(){
    super();
    this.attachShadow({mode:"open"}).innerHTML=`
    <style>
    ha-card{display:block;padding:10px 16px 9px;font:13px var(--primary-font-family,Roboto,sans-serif);font-variant-numeric:tabular-nums;color:var(--primary-text-color,#202124)}
    aside:not([hidden]){display:flex;justify-content:space-between;gap:4px;align-items:center;font-weight:600;min-height:20px}
    aside strong{text-align:right;color:var(--primary-text-color);font-size:12px}
    aside em{font-style:normal;white-space:nowrap;background:#b92332;color:white;border-radius:4px;padding:1px 5px;font-size:12px}
    ha-card:has(aside:not([hidden])){padding-block:6px}
    aside:not([hidden]) ~ section article{background:#9299a533;box-shadow:none}
    .repair{position:absolute;inset:10px 0 auto;height:19px;background:#e53946;border-radius:3px;pointer-events:none}
    header{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:18px}
    span{color:var(--secondary-text-color,#65717c);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    b{white-space:nowrap;font-weight:600}
    section{position:relative;height:39px}
    article{position:absolute;inset:10px 0;background:#ffe39a;box-shadow:inset 0 0 0 1px #82570033;border-radius:5px;overflow:hidden}
    button{position:absolute;top:0;height:100%;border:0;background:transparent;padding:0;cursor:pointer;touch-action:manipulation}
    button:before{content:"";position:absolute;inset:10px 0;background:#354052;border-radius:3px}
    button[aria-pressed=true]:before{box-shadow:inset 0 0 0 2px #38cced}
    @media (hover:hover){button:hover:before{box-shadow:inset 0 0 0 2px #8de8ff}}
    button:focus-visible{outline:2px solid var(--primary-color,#0284ad)}
    i{position:absolute;width:2px;top:5px;bottom:5px;background:#ed7324;pointer-events:none;box-shadow:0 0 0 1px #42250e}
    i:after{content:"";position:absolute;top:-2px;left:-2px;background:inherit;width:6px;height:6px;border-radius:50%}
    footer{position:relative;height:13px;font-size:11px}
    footer span{position:absolute;transform:translateX(-50%)}
    footer span:first-child{transform:none}footer span:last-child{transform:translateX(-100%)}
    </style>
    <ha-card><aside hidden role="status"><em>Авария ДТЕК</em><strong></strong></aside><header><span>Сегодня</span><b>Загрузка…</b></header><section></section><footer></footer></ha-card>`;
    this.repair=document.createElement("div");
    this.repair.className="repair";
    this.$=s=>this.shadowRoot.querySelector(s);
    this.seq=0;
  }
  setConfig(c){
    if(!/^calendar\.[a-z0-9_]+$/.test(c.entity))throw Error("Укажите entity календаря");
    this.cfg=c;this.key=null;this.pick=null;if(this.events)this.highlight();this.tick();
  }
  getCardSize(){return 2}
  getGridOptions(){return {columns:12,rows:2}}
  connectedCallback(){this.timer=setInterval(()=>this.tick(),15000);this.tick()}
  disconnectedCallback(){clearInterval(this.timer);this.seq++;this.key=null}
  set hass(h){this.h=h;this.tick()}
  tick(){
    if(!this.isConnected||!this.h||!this.cfg)return;
    const id=this.cfg.entity, state=this.h.states[id],now=Date.now(),date=parts(now).date;
    const report=emergencyReport(this.h,this.cfg,now);
    if(report){
      if(!this.inEmergency||this.calendarId!==id||this.date!==date){
        this.inEmergency=true;
        this.seq++; // Ignore a calendar response still in flight.
        this.key=null;this.pick=null;this.calendarId=id;this.date=date;
        this.start=midnight(date);this.end=midnight(date+86400000);
        this.$("aside").hidden=false;
        this.events=[];this.draw();
      }
      this.showReport(report,now);
      return;
    }
    if(this.inEmergency){
      this.inEmergency=false;this.$("aside").hidden=true;
      this.message("Загрузка…");
    }
    const key=[id,date,state?.last_updated,state?.state,Math.floor(now/300000)].join("/");
    if(this.key===key){
      if(this.events&&this.minute!==Math.floor(now/60000))this.highlight();
      return;
    }
    this.key=key;
    const seq=++this.seq;
    if(this.date!==date||this.calendarId!==id){this.pick=null;this.message("Загрузка…")}
    this.calendarId=id;this.date=date;this.start=midnight(date);this.end=midnight(date+86400000);
    if(!state||["unknown","unavailable"].includes(state.state))return this.message("Календарь недоступен");
    const q=new URLSearchParams({start:new Date(this.start).toISOString(),end:new Date(this.end).toISOString()});
    this.h.callApi("GET","calendars/"+id+"?"+q).then(data=>{
      if(seq!==this.seq)return;
      const parse=v=>Date.parse(v?.dateTime??v?.date_time??v);
      const events=data.map(e=>({a:parse(e.start),b:parse(e.end)})).filter(e=>e.a<this.end&&e.b>this.start&&e.b>e.a).sort((a,b)=>a.a-b.a);
      if(!events.length)return this.message(data.length?"Неизвестный формат":"Нет интервалов в календаре");
      this.events=events;this.draw();
    }).catch(()=>{if(seq===this.seq)this.message("Ошибка загрузки")});
  }
  showReport(report,now){
    this.$("i").style.left=this.pos(now);
    this.$("strong").textContent=report.label;
    this.$("span").textContent=this.cfg.title||"По адресу";
    this.$("b").textContent=report.from===null?"Начало неизвестно":
      "С "+report.startLabel;
    if(report.from===null||report.from>=report.to){
      this.repair.remove();return;
    }
    this.repair.style.left=this.pos(report.from);
    this.repair.style.width="calc("+this.pos(report.to)+" - "+this.pos(report.from)+")";
    if(!this.repair.parentNode)this.$("section").insertBefore(this.repair,this.$("i"));
  }
  message(t){
    this.events=null;this.$("section").replaceChildren();this.$("footer").replaceChildren();
    this.$("span").textContent=this.cfg.title||"Сегодня";this.$("b").textContent=t;
  }
  pos(t){return 100*Math.min(1,Math.max(0,(t-this.start)/(this.end-this.start)))+"%"}
  draw(){
    const row=this.$("section"),axis=this.$("footer");
    row.replaceChildren(document.createElement("article"));axis.replaceChildren();
    for(let t=this.start;t<this.end;t+=3600000){
      const p=parts(t);
      if(p.minutes%240===0)this.label(t,p.time.slice(0,2));
    }
    this.label(this.end,"24");
    for(const e of this.events){
      const btn=document.createElement("button");
      e.label=(e.a<this.start?"−1 д ":"")+parts(e.a).time+"–"+(e.b===this.end?"24:00":parts(e.b).time+(e.b>this.end?" +1 д":""))+" · "+duration(e.b-e.a);
      btn.title=e.label;btn.setAttribute("aria-label",e.label);
      btn.style.left=this.pos(e.a);btn.style.width="calc("+this.pos(e.b)+" - "+this.pos(e.a)+")";
      btn.onclick=()=>{this.pick=this.pick===e.a?null:e.a;this.highlight()};
      row.append(btn);e.btn=btn;
    }
    row.append(document.createElement("i"));this.highlight();
  }
  label(t,v){const s=document.createElement("span");s.textContent=v;s.style.left=this.pos(t);this.$("footer").append(s)}
  highlight(){
    const now=Date.now();this.minute=Math.floor(now/60000);
    this.$("i").style.left=this.pos(now);
    if(this.inEmergency)return;
    const chosen=this.events.find(e=>e.a===this.pick);
    const e=chosen||this.events.find(e=>e.b>now)||this.events.at(-1);
    for(const item of this.events)item.btn.setAttribute("aria-pressed",String(item===e));
    const status=chosen?"Выбрано":e.b<=now?"Завершено":e.a<=now?"По графику сейчас":"Ближайшее";
    this.$("span").textContent=(this.cfg.title?this.cfg.title+" · ":"")+(this.calendarId.includes("last_known")?"Копия":status);
    this.$("b").textContent=e.label;
  }
}
if(!customElements.get("outage-strip"))customElements.define("outage-strip",OutageStrip);
class OutageStripEditor extends HTMLElement {
  constructor(){
    super();
    const root=this.attachShadow({mode:"open"});
    root.innerHTML=`<style>label{display:block;margin:12px 0}select,input{display:block;box-sizing:border-box;width:100%;margin-top:5px;padding:10px;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color,#999);border-radius:6px}</style>
    <label>Календарь отключений<select></select></label>
    <label>Название (необязательно)<input placeholder="Дом"></label>`;
    this.select=root.querySelector("select");
    this.input=root.querySelector("input");
    this.select.onchange=()=>this.update("entity",this.select.value);
    this.input.oninput=()=>this.update("title",this.input.value);
  }
  update(field,value){
    this.cfg={...this.cfg,[field]:value};
    this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this.cfg},bubbles:true,composed:true}));
  }
  setConfig(config){
    this.cfg=config;
    if(this.input.value!==(config.title||""))this.input.value=config.title||"";
    this.refresh();
  }
  set hass(hass){this.h=hass;this.refresh()}
  refresh(){
    if(!this.cfg||!this.h)return;
    const items=Object.entries(this.h.states).filter(([id])=>id.startsWith("calendar."))
      .map(([id,s])=>[id,s.attributes.friendly_name||id]);
    const key=JSON.stringify([items,this.cfg.entity]);
    if(key===this.key)return;
    this.key=key;
    if(!items.some(([id])=>id===this.cfg.entity))items.unshift([this.cfg.entity||"","Выберите календарь"]);
    this.select.replaceChildren(...items.map(([id,label])=>new Option(label,id)));
    this.select.value=this.cfg.entity||"";
  }
}
if(!customElements.get("outage-strip-editor"))customElements.define("outage-strip-editor",OutageStripEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(card=>card.type==="outage-strip")){
  window.customCards.push({type:"outage-strip",name:"Outage Strip",description:"Отключения на сегодня. Нажмите на интервал, чтобы увидеть время и длительность.",preview:true});
}

