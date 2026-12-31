const pageInfo={
 overview:{title:"Visão geral",subtitle:"Dados em tempo real do Solar Trades."},
 team:{title:"Equipe",subtitle:"Membros identificados pelos cargos oficiais do Discord."},
 hierarchy:{title:"Hierarquia",subtitle:"Estrutura real dos cargos da equipe, na ordem do servidor."},
 performance:{title:"Desempenho",subtitle:"Atividade registrada pelo Kaito nos últimos 30 dias."},
 records:{title:"Registros",subtitle:"Últimas movimentações registradas pelo Kaito."}
};
const crumbLabels={overview:"VISÃO GERAL",team:"EQUIPE",hierarchy:"HIERARQUIA",performance:"DESEMPENHO",records:"REGISTROS"};
let solarData=null;
let currentPage="overview";
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function fmtDate(value){if(!value)return "—";const d=new Date(value);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short"}).format(d)}
function pageHeader(info){return '<div class="welcome-row"><div><div class="eyebrow"><span></span>CENTRAL DA EQUIPE</div><h1>'+info.title+'<span>.</span></h1><p>'+info.subtitle+'</p></div><div class="date-chip">◷ '+new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"long",year:"numeric"}).format(new Date())+'</div></div>'}
function eventLabel(type){return ({member_join:"Entrada de membro",member_leave:"Saída de membro",command:"Comando utilizado",bot_online:"Kaito iniciou",bot_reconnected:"Kaito reconectou",server_join:"Bot adicionado",settings_update:"Configurações alteradas",roles_assigned:"Cargos atribuídos",role_permissions_updated:"Permissões alteradas",flow_execution:"Fluxo executado",flow_config:"Fluxo atualizado",command_config:"Comando atualizado"})[type]||type||"Evento"}
function renderOverview(){
 const d=solarData,s=d.summary||{},ev=d.events||[];
 return pageHeader(pageInfo.overview)+
 '<div class="live-strip"><span class="live-dot"></span> CONECTADO AO KAITO <span class="live-sep">·</span> '+esc(d.server?.name||"Solar Trades")+' <span class="live-sep">·</span> Atualizado '+esc(fmtDate(d.updated_at))+'</div>'+
 '<section class="stats-grid">'+
 stat("MEMBROS DA EQUIPE",s.staff_count??0,"Cargos a partir de Equipe Staff")+
 stat("CARGOS NA HIERARQUIA",s.staff_role_count??0,"Cargos reais do servidor")+
 stat("EVENTOS · 30 DIAS",s.events_30d??0,"Registros armazenados pelo Kaito")+
 stat("COMANDOS · 30 DIAS",s.commands_30d??0,"Comandos concluídos e registrados")+
 '</section><section class="dashboard-grid"><article class="panel"><div class="panel-heading"><div><span class="panel-kicker">ESTRUTURA</span><h2>Hierarquia da equipe</h2></div><button class="text-btn" data-go="hierarchy">Ver hierarquia ↗</button></div><div class="role-preview">'+(d.staff_roles||[]).slice(0,6).map(r=>'<div class="role-preview-row"><span class="role-color" style="background:'+esc(r.color)+'"></span><b>'+esc(r.name)+'</b><small>'+esc(r.members)+' membros</small></div>').join("")+'</div></article>'+
 '<article class="panel"><div class="panel-heading"><div><span class="panel-kicker">EQUIPE</span><h2>Membros por cargo</h2></div><button class="text-btn" data-go="team">Ver equipe ↗</button></div><div class="team-list">'+(d.staff_members||[]).slice(0,5).map(memberRow).join("")+'</div></article></section>'+
 '<section class="panel"><div class="panel-heading"><div><span class="panel-kicker">ATIVIDADE RECENTE</span><h2>Últimos registros</h2></div><button class="text-btn" data-go="records">Todos os registros ↗</button></div>'+eventsTable(ev.slice(0,6))+'</section>';
}
function stat(label,value,sub){return '<article class="stat-card"><div class="stat-top">'+label+'</div><div class="stat-value">'+esc(value)+'</div><div class="stat-foot">'+esc(sub)+'</div></article>'}
function memberRow(m){return '<div class="team-row"><img class="member-avatar-img" src="'+esc(m.avatar)+'" alt=""><div class="member-info"><strong>'+esc(m.name)+'</strong><small>'+esc(m.highest_role)+'</small></div><span class="member-role-count">'+(m.roles||[]).length+' cargo(s)</span></div>'}
function renderTeam(){
 const members=solarData.staff_members||[];
 return pageHeader(pageInfo.team)+'<div class="panel"><div class="panel-heading"><div><span class="panel-kicker">MEMBROS AUTORIZADOS</span><h2>'+members.length+' pessoas na equipe</h2></div><span class="live-tag">DADOS DO DISCORD</span></div><div class="real-team-grid">'+(members.length?members.map(m=>'<article class="real-member"><img src="'+esc(m.avatar)+'" alt=""><div><strong>'+esc(m.name)+'</strong><small>'+esc(m.username)+'</small><span class="member-main-role">'+esc(m.highest_role)+'</span></div></article>').join(""):'<p class="empty-state">Nenhum membro da equipe foi retornado pelo Kaito.</p>')+'</div></div>';
}
function renderHierarchy(){
 const roles=solarData.staff_roles||[],members=solarData.staff_members||[];
 return pageHeader(pageInfo.hierarchy)+'<div class="hierarchy-list">'+roles.map((r,i)=>'<article class="hierarchy-card"><div class="hierarchy-number">'+String(i+1).padStart(2,"0")+'</div><span class="role-color" style="background:'+esc(r.color)+'"></span><div class="hierarchy-role-main"><strong>'+esc(r.name)+'</strong><small>Posição '+esc(r.position)+' · '+esc(r.members)+' membro(s)</small></div><span class="hierarchy-chevron">⌄</span><div class="hierarchy-members">'+members.filter(m=>(m.roles||[]).some(x=>x.id===r.id)).map(m=>'<span>'+esc(m.name)+'</span>').join("")+'</div></article>').join("")+'</div>';
}
function renderPerformance(){
 const s=solarData.summary||{};
 const bars=[["Entradas",s.joins_30d||0],["Saídas",s.leaves_30d||0],["Comandos",s.commands_30d||0],["Eventos",s.events_30d||0]];
 const max=Math.max(1,...bars.map(x=>x[1]));
 return pageHeader(pageInfo.performance)+'<section class="stats-grid">'+stat("EVENTOS",s.events_30d||0,"Últimos 30 dias")+stat("COMANDOS",s.commands_30d||0,"Últimos 30 dias")+stat("ENTRADAS",s.joins_30d||0,"Últimos 30 dias")+stat("SAÍDAS",s.leaves_30d||0,"Últimos 30 dias")+'</section><article class="panel"><div class="panel-heading"><div><span class="panel-kicker">MOVIMENTAÇÕES</span><h2>Resumo de atividade · 30 dias</h2></div></div><div class="metric-bars">'+bars.map(x=>'<div class="metric-row"><span>'+x[0]+'</span><div><i style="width:'+Math.round(x[1]/max*100)+'%"></i></div><b>'+x[1]+'</b></div>').join("")+'</div><p class="data-footnote">Contagem baseada nos eventos persistidos pelo Kaito. Não representa métricas de mensagens que o bot não registra.</p></article>';
}
function eventsTable(events){return '<div class="events-list">'+(events.length?events.map(e=>'<div class="event-row"><span class="event-mark">•</span><div><strong>'+esc(eventLabel(e.type))+'</strong><small>'+esc(e.detail||"")+' · '+esc(e.guild_name||"Solar Trades")+'</small></div><time>'+esc(fmtDate(e.at))+'</time></div>').join(""):'<p class="empty-state">Ainda não há registros disponíveis.</p>')+'</div>'}
function renderRecords(){return pageHeader(pageInfo.records)+'<article class="panel"><div class="panel-heading"><div><span class="panel-kicker">LOG DO KAITO</span><h2>'+(solarData.events||[]).length+' registros recentes</h2></div><span class="live-tag">TEMPO REAL</span></div>'+eventsTable(solarData.events||[])+'</article>'}
function showPage(page){
 currentPage=page;const info=pageInfo[page]||pageInfo.overview;
 document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 document.getElementById("crumb").textContent=crumbLabels[page]||crumbLabels.overview;
 document.title="Solar Staff — "+info.title;
 document.getElementById("sidebar").classList.remove("open");
 const root=document.getElementById("contentRoot");
 if(!solarData){root.innerHTML=pageHeader(info)+'<div class="data-error">Os dados do Kaito ainda não foram carregados.</div>';return}
 root.innerHTML=({overview:renderOverview,team:renderTeam,hierarchy:renderHierarchy,performance:renderPerformance,records:renderRecords}[page]||renderOverview)();
 root.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
async function loadSolarData(){
 const root=document.getElementById("contentRoot");
 root.innerHTML='<div class="data-loading">Buscando cargos, membros e registros reais no Kaito…</div>';
 const response=await fetch("/api/solar-data",{credentials:"same-origin",cache:"no-store"});
 const data=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(data.error||"Não foi possível carregar os dados.");
 solarData=data;
}
async function initializeSolarLogin(){
 const screen=document.getElementById("loginScreen"),app=document.getElementById("dashboardApp"),button=document.getElementById("discordLogin"),error=document.getElementById("loginError");
 try{
  const response=await fetch("/api/auth/me",{credentials:"same-origin",cache:"no-store"});
  if(response.ok){const session=await response.json();if(session.authenticated){
   screen.hidden=true;app.hidden=false;
   const name=session.user?.global_name||session.user?.username||"Membro";
   const avatar=session.user?.avatar;
   document.querySelectorAll(".profile-copy strong").forEach(el=>el.textContent=name);
   document.querySelectorAll(".avatar,.top-avatar").forEach(el=>{if(avatar){el.textContent="";el.style.backgroundImage="url(https://cdn.discordapp.com/avatars/"+session.user.id+"/"+avatar+".png?size=96)";el.style.backgroundSize="cover";el.style.backgroundPosition="center"}else el.textContent=name.slice(0,1).toUpperCase()});
   try{await loadSolarData();showPage("overview")}catch(err){document.getElementById("contentRoot").innerHTML='<div class="data-error"><b>Não foi possível carregar o painel.</b><p>'+esc(err.message)+'</p><small>Verifique se você possui um cargo a partir de Equipe Staff e tente atualizar.</small></div>'}
   return;
  }}
 }catch(e){error.textContent="Não foi possível verificar sua sessão. Atualize a página."}
 screen.hidden=false;app.hidden=true;
 button.addEventListener("click",()=>{button.disabled=true;button.textContent="Conectando ao Discord…";location.href="/api/auth/login"});
}
initializeSolarLogin();
