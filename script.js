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
let profileThreeCleanup=null;
let profileThreeModule=null;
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
function memberRow(m){return '<button class="team-row team-row-button" type="button" data-member-id="'+esc(m.id)+'"><img class="member-avatar-img" src="'+esc(m.avatar)+'" alt=""><span class="member-info"><strong>'+esc(m.name)+'</strong><small>'+esc(m.highest_role)+'</small></span><span class="member-role-count">'+(m.roles||[]).length+' cargo(s) ↗</span></button>'}
function roleIcon(name){
 const n=String(name||"").toLowerCase();
 if(n.includes("fundador")||n.includes("presidente"))return "♛";
 if(n.includes("1st")||n.includes("staff"))return "✦";
 if(n.includes("coorden"))return "◇";
 if(n.includes("diretor"))return "▥";
 if(n.includes("gerente"))return "▣";
 if(n.includes("supervisor"))return "⬡";
 if(n.includes("estagi"))return "✧";
 return "✦";
}
function renderTeam(){
 const members=solarData.staff_members||[];
 return pageHeader(pageInfo.team)+'<div class="team-intro-banner"><div class="team-banner-symbol">☀</div><div><span class="panel-kicker">SOLAR TRADES · EQUIPE OFICIAL</span><h2>Uma equipe forte. Uma comunidade ainda maior.</h2><p>Selecione um integrante para ver seu perfil, cargos e informações.</p></div><div class="team-banner-crown">♛</div></div><div class="team-toolbar"><div><span class="panel-kicker">QUEM FAZ A SOLAR ACONTECER</span><h2>'+members.length+' integrante(s)</h2></div><label class="team-search"><span>⌕</span><input id="teamSearch" type="search" placeholder="Buscar membro ou cargo..." autocomplete="off"></label></div><div class="member-card-grid" id="memberCardGrid">'+(members.length?members.map(m=>'<button class="member-card" type="button" data-member-id="'+esc(m.id)+'"><span class="member-card-glow"></span><span class="member-card-avatar-wrap"><img src="'+esc(m.avatar)+'" alt="" loading="lazy"><i>✦</i></span><span class="member-card-copy"><strong>'+esc(m.name)+'</strong><small>@'+esc(m.username)+'</small><span class="member-card-role"><b>'+roleIcon(m.highest_role)+'</b>'+esc(m.highest_role)+'</span></span><span class="member-card-footer"><span>'+((m.roles||[]).length)+' cargo(s)</span><span>VER PERFIL ↗</span></span></button>').join(""):'<p class="empty-state">Nenhum membro da equipe foi retornado pelo Kaito.</p>')+'</div><p class="team-search-empty" id="teamSearchEmpty" hidden>Nenhum integrante corresponde à sua busca.</p>';
}
function discordCreatedAt(id){try{return new Date(Number((BigInt(id)>>22n)+1420070400000n)).toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"})}catch{return "—"}}
function openMember(id){
 const m=(solarData?.staff_members||[]).find(x=>String(x.id)===String(id));if(!m)return;
 const modal=document.getElementById("memberModal"),content=document.getElementById("memberModalContent");if(!modal||!content)return;
 const roles=(m.roles||[]).slice().sort((a,b)=>(b.position||0)-(a.position||0));
 const adminPanel=solarData?.viewer?.is_owner?'<section class="owner-admin-panel"><div class="owner-admin-heading"><span class="panel-kicker">OWNER CONTROL CENTER</span><h3>Administração do integrante</h3><p>As ações são executadas pelo Kaito no servidor Solar Trades.</p></div><div class="admin-action-card"><label>Gerenciar cargos</label><select data-admin-role><option value="">Selecione um cargo</option>'+(solarData.admin_roles||[]).map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+'</option>').join("")+'</select><div class="admin-action-buttons"><button type="button" data-admin-action="add_role">Adicionar cargo</button><button type="button" data-admin-action="remove_role">Remover cargo</button></div></div><div class="admin-action-card"><label>Aplicar advertência (Warning)</label><textarea data-admin-message maxlength="1500" placeholder="Descreva o aviso que será enviado na DM..."></textarea><input data-admin-reason placeholder="Motivo da advertência (opcional)"><button type="button" data-admin-action="warn">Aplicar warning</button><small class="admin-warning-hint">1º aviso: 1ST WARNING · 2º: 2ND WARNING · 3º: 3RD WARNING</small></div><div class="admin-action-card"><label>Aplicar timeout</label><select data-admin-duration><option value="10">10 minutos</option><option value="60">1 hora</option><option value="1440">24 horas</option><option value="10080">7 dias</option><option value="40320">28 dias</option></select><input data-admin-reason placeholder="Motivo do timeout"><button type="button" data-admin-action="timeout">Aplicar timeout</button></div><div class="admin-danger-actions"><button type="button" data-admin-action="kick">Expulsar membro</button><button type="button" data-admin-action="ban">Banir membro</button></div><p class="admin-action-status" data-admin-status role="status"></p></section>':'';
 content.innerHTML='<div class="profile-cover"><div class="profile-3d-scene" id="profileThreeScene" aria-hidden="true"></div><span class="profile-cover-orb">☀</span><span class="profile-cover-label">SOLAR TRADES · MEMBER PROFILE</span><span class="profile-cover-crown">♛</span></div><div class="profile-main"><div class="profile-avatar-3d"><img src="'+esc(m.avatar||"")+'" alt="Avatar de '+esc(m.name)+'"></div><div class="profile-identity"><span class="panel-kicker">INTEGRANTE DA EQUIPE</span><h2 id="memberModalName">'+esc(m.name)+'</h2><p>@'+esc(m.username||"discord-user")+'</p><span class="profile-primary-role">'+roleIcon(m.highest_role)+' '+esc(m.highest_role||"Equipe Solar")+'</span></div></div><div class="profile-info-grid"><article class="profile-info-card"><span>✦</span><small>CARGO PRINCIPAL</small><strong>'+esc(m.highest_role||"—")+'</strong></article><article class="profile-info-card"><span>◈</span><small>TOTAL DE CARGOS</small><strong>'+roles.length+'</strong></article><article class="profile-info-card"><span>◷</span><small>ENTROU NO SERVIDOR</small><strong>'+esc(m.joined_at?fmtDate(m.joined_at):"Não disponível")+'</strong></article><article class="profile-info-card"><span>◎</span><small>CONTA DISCORD CRIADA</small><strong>'+esc(discordCreatedAt(m.id))+'</strong></article></div><section class="profile-roles-section"><div class="profile-section-heading"><div><span class="panel-kicker">IDENTIDADE NO SERVIDOR</span><h3>Cargos do integrante</h3></div><span class="profile-role-count">'+roles.length+' CARGOS</span></div><div class="profile-role-chips">'+(roles.length?roles.map(r=>'<span class="profile-role-chip"><i style="--role-color:'+esc(r.color||"#b98532")+'"></i>'+esc(r.name)+'</span>').join(""):'<span class="profile-role-chip">Sem cargos adicionais</span>')+'</div></section><section class="profile-details"><div><small>NOME DE USUÁRIO</small><strong>@'+esc(m.username||"—")+'</strong></div><div><small>ID DO DISCORD</small><strong class="profile-id">'+esc(m.id)+'</strong></div></section><div class="profile-footer-actions"><a href="https://discord.com/users/'+encodeURIComponent(m.id)+'" target="_blank" rel="noopener noreferrer">ABRIR PERFIL NO DISCORD <span>↗</span></a><button type="button" data-copy-member="'+esc(m.id)+'">COPIAR ID <span>▣</span></button></div>'+adminPanel;
 const staffIdentifier=m.staff_identifier||("ST-"+String(m.id).slice(-8));
 const rolesSection=content.querySelector(".profile-roles-section");
 if(rolesSection){
  rolesSection.insertAdjacentHTML("beforebegin",'<section class="solar-id-section"><div class="solar-id-section-heading"><div><span class="panel-kicker">IDENTIFICAÇÃO OFICIAL</span><h3>Solar ID</h3></div><span class="solar-id-live"><i></i> MEMBRO ATIVO</span></div><article class="solar-id-card"><div class="solar-id-card-top"><div class="solar-id-brand-mark">S</div><div class="solar-id-brand"><strong>SOLAR <em>TRADES</em></strong><small>COMUNIDADE · TROCAS · PARCERIAS</small></div><span class="solar-id-card-crown">♛</span></div><div class="solar-id-card-person"><img src="'+esc(m.avatar||"")+'" alt="Foto de '+esc(m.name)+'"><div class="solar-id-card-person-copy"><small>MEMBRO OFICIAL DA EQUIPE</small><strong>'+esc(m.name)+'</strong><span>'+esc(m.highest_role||"Equipe Solar")+'</span></div></div><div class="solar-id-card-bottom"><div><small>ID DO STAFF</small><strong>'+esc(staffIdentifier)+'</strong></div><div><small>ENTRADA</small><strong>'+esc(m.joined_at?new Date(m.joined_at).toLocaleDateString("pt-BR"):"—")+'</strong></div><div><small>STATUS</small><strong class="solar-id-active">● ATIVO</strong></div></div><div class="solar-id-card-footer">OFFICIAL STAFF MEMBER <span>DISCORD ID · '+esc(m.id)+'</span></div></article></section>');
 }
 modal.hidden=false;modal.classList.remove("is-open","is-visible");document.body.classList.add("modal-open");void modal.offsetWidth;requestAnimationFrame(()=>{modal.classList.add("is-visible");setTimeout(()=>modal.classList.add("is-open"),90)});startProfileThree();
}

async function runOwnerAdminAction(button){
 const card=button.closest(".owner-admin-panel"),status=card?.querySelector("[data-admin-status]");if(!card||!status)return;
 const action=button.dataset.adminAction,targetId=document.querySelector("#memberModalContent .profile-id")?.textContent?.trim();if(!targetId)return;
 const actionCard=button.closest(".admin-action-card");const roleId=card.querySelector("[data-admin-role]")?.value||"",reason=actionCard?.querySelector("[data-admin-reason]")?.value||"",message=card.querySelector("[data-admin-message]")?.value||"",duration=Number(card.querySelector("[data-admin-duration]")?.value||0);
 if((action==="add_role"||action==="remove_role")&&!roleId){status.textContent="Selecione um cargo primeiro.";return}
 if(action==="warn"&&!message.trim()){status.textContent="Escreva o aviso antes de enviar.";return}
 const labels={add_role:"Adicionar este cargo ao integrante?",remove_role:"Remover este cargo do integrante?",warn:"Aplicar o próximo nível de warning e enviar o aviso por mensagem privada?",timeout:"Aplicar timeout neste integrante?",kick:"Expulsar este integrante do servidor?",ban:"Banir este integrante do servidor?"};
 if(!confirm(labels[action]||"Confirmar ação administrativa?"))return;
 button.disabled=true;status.textContent="Executando pelo Kaito…";
 try{
  const response=await fetch("/api/solar-admin",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,target_id:targetId,role_id:roleId,reason,message,duration_minutes:duration})});
  const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"admin_action_failed");
  status.textContent=action==="warn"?(data.warning_level+"º warning aplicado ("+(data.warning_role?.name||"cargo atualizado")+"). "+(data.dm_delivered?"Aviso enviado por DM.":"Cargo aplicado, mas o membro bloqueia mensagens privadas.")):"Ação concluída com sucesso!";
  if(action!=="warn")setTimeout(()=>location.reload(),1100);
 }catch(error){status.textContent="Não foi possível concluir: "+String(error.message||error)}
 finally{button.disabled=false}
}
function closeMemberProfile(){
 const modal=document.getElementById("memberModal");if(!modal||modal.hidden)return;
 modal.classList.remove("is-open","is-visible");document.body.classList.remove("modal-open");
 if(profileThreeCleanup){profileThreeCleanup();profileThreeCleanup=null}
 setTimeout(()=>{modal.hidden=true;const scene=document.getElementById("profileThreeScene");if(scene)scene.replaceChildren()},620);
}
async function startProfileThree(){
 const host=document.getElementById("profileThreeScene");if(!host)return;
 try{
  if(!profileThreeModule)profileThreeModule=await import("https://cdn.jsdelivr.net/npm/three@0.171.0/build/three.module.js");
  if(!host.isConnected)return;
  const THREE=profileThreeModule,scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.1,100);
  camera.position.set(0,0,8);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth||520,host.clientHeight||124);renderer.setClearColor(0x000000,0);host.replaceChildren(renderer.domElement);
  const group=new THREE.Group();scene.add(group);
  const gold=new THREE.MeshStandardMaterial({color:0xd99b42,metalness:.82,roughness:.24,transparent:true,opacity:.72});
  const pale=new THREE.MeshStandardMaterial({color:0xffd78a,metalness:.72,roughness:.2,transparent:true,opacity:.42});
  [0,1,2].forEach(n=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(1.15+n*.29,.012,8,100),n===1?pale:gold);ring.rotation.set(.9+n*.24,.25+n*.35,.35*n);group.add(ring)});
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),new THREE.MeshStandardMaterial({color:0xc9852b,metalness:.7,roughness:.25,wireframe:true,transparent:true,opacity:.42}));group.add(core);
  const particlesGeo=new THREE.BufferGeometry(),positions=[];
  for(let i=0;i<90;i++){const radius=1.3+Math.random()*2.4,angle=Math.random()*Math.PI*2;positions.push(Math.cos(angle)*radius,(Math.random()-.5)*2.5,Math.sin(angle)*radius)}
  particlesGeo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  const particles=new THREE.Points(particlesGeo,new THREE.PointsMaterial({color:0xf2bd63,size:.025,transparent:true,opacity:.65}));group.add(particles);
  scene.add(new THREE.AmbientLight(0xffffff,.8));const light=new THREE.PointLight(0xffbd59,18,12);light.position.set(2,2,4);scene.add(light);
  let frame=0,raf=0,alive=true;const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const resize=()=>{if(!alive)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)};
  const observer=new ResizeObserver(resize);observer.observe(host);
  const render=()=>{if(!alive)return;raf=requestAnimationFrame(render);if(!reduce){group.rotation.y+=.0035;group.rotation.x=Math.sin(frame*.004)*.055;particles.rotation.y-=.0015;core.rotation.x+=.004;core.rotation.y-=.006;frame++}renderer.render(scene,camera)};
  resize();render();
  profileThreeCleanup=()=>{alive=false;cancelAnimationFrame(raf);observer.disconnect();renderer.dispose();particlesGeo.dispose();gold.dispose();pale.dispose();core.material.dispose();particles.material.dispose();renderer.domElement.remove()};
 }catch(error){host.dataset.fallback="true"}
}
function renderHierarchy(){
 const roles=solarData.staff_roles||[],members=solarData.staff_members||[];
 return pageHeader(pageInfo.hierarchy)+'<div class="hierarchy-intro"><span>♛</span><div><b>Estrutura oficial da Solar</b><small>Toque em um integrante para abrir seu perfil completo.</small></div></div><div class="hierarchy-list">'+roles.map((r,i)=>'<article class="hierarchy-card"><div class="hierarchy-number">'+String(i+1).padStart(2,"0")+'</div><span class="role-color" style="background:'+esc(r.color)+'"></span><div class="hierarchy-role-main"><strong>'+esc(r.name)+'</strong><small>Posição '+esc(r.position)+' · '+esc(r.members)+' membro(s)</small></div><span class="hierarchy-chevron">✦</span><div class="hierarchy-members">'+members.filter(m=>(m.roles||[]).some(x=>x.id===r.id)).map(m=>'<button type="button" data-member-id="'+esc(m.id)+'"><img src="'+esc(m.avatar)+'" alt="">'+esc(m.name)+' ↗</button>').join("")+'</div></article>').join("")+'</div>';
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
 const search=document.getElementById("teamSearch");
 if(search)search.addEventListener("input",()=>{const q=search.value.trim().toLocaleLowerCase("pt-BR");let shown=0;document.querySelectorAll("#memberCardGrid .member-card").forEach(card=>{const m=solarData.staff_members.find(x=>String(x.id)===card.dataset.memberId);const hay=[m?.name,m?.username,m?.highest_role,...(m?.roles||[]).map(r=>r.name)].join(" ").toLocaleLowerCase("pt-BR");const visible=hay.includes(q);card.hidden=!visible;if(visible)shown++});document.getElementById("teamSearchEmpty").hidden=shown!==0;});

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

document.addEventListener("click",event=>{
 const member=event.target.closest("[data-member-id]");if(member){event.preventDefault();openMember(member.dataset.memberId);return}
 const modal=document.getElementById("memberModal");
 if(event.target.closest("[data-close-member]")){closeMemberProfile();return}
 const admin=event.target.closest("[data-admin-action]");if(admin){event.preventDefault();runOwnerAdminAction(admin);return}
 const copy=event.target.closest("[data-copy-member]");if(copy){const value=copy.dataset.copyMember;const done=()=>{copy.innerHTML="ID COPIADO ✓"};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(done).catch(()=>{copy.textContent=value});else copy.textContent=value}
});
document.addEventListener("keydown",event=>{if(event.key==="Escape"){const modal=document.getElementById("memberModal");if(modal&&!modal.hidden){closeMemberProfile()}}});
