const pageInfo={
 overview:{title:"Visão geral",subtitle:"Acompanhe a operação e o desempenho da equipe Solar."},
 team:{title:"Equipe",subtitle:"Acompanhe os membros e a organização da equipe."},
 performance:{title:"Desempenho",subtitle:"Visualize a atividade e os resultados da equipe."},
 records:{title:"Registros",subtitle:"Consulte o histórico de movimentações da equipe."}
};
const crumbLabels={overview:"VISÃO GERAL",team:"EQUIPE",performance:"DESEMPENHO",records:"REGISTROS"};
function showPage(page){
 const info=pageInfo[page]||pageInfo.overview;
 document.querySelectorAll(".nav-link").forEach(button=>button.classList.toggle("active",button.dataset.page===page));
 document.getElementById("pageTitle").innerHTML=info.title+'<span>.</span>';
 document.getElementById("pageSubtitle").textContent=info.subtitle;
 document.getElementById("crumb").textContent=crumbLabels[page]||crumbLabels.overview;
 document.title="Solar Staff — "+info.title;
 document.getElementById("sidebar").classList.remove("open");
}
document.querySelectorAll(".nav-link").forEach(button=>button.addEventListener("click",()=>showPage(button.dataset.page)));
document.querySelectorAll("[data-go]").forEach(button=>button.addEventListener("click",()=>showPage(button.dataset.go)));
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("today").textContent=new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"long",year:"numeric"}).format(new Date());

async function initializeSolarLogin(){
 const screen=document.getElementById("loginScreen"),app=document.getElementById("dashboardApp"),button=document.getElementById("discordLogin"),error=document.getElementById("loginError");
 const params=new URLSearchParams(location.search);
 if(params.has("error")) error.textContent="Não foi possível concluir o login. Tente novamente.";
 try{
  const response=await fetch("/api/auth/me",{credentials:"same-origin",cache:"no-store"});
  if(response.ok){const data=await response.json();if(data.authenticated){screen.hidden=true;app.hidden=false;
   const name=data.user?.global_name||data.user?.username||"Membro";const avatar=data.user?.avatar;
   document.querySelectorAll(".profile-copy strong").forEach(el=>el.textContent=name);
   document.querySelectorAll(".avatar,.top-avatar").forEach(el=>{if(avatar){el.textContent="";el.style.backgroundImage="url(https://cdn.discordapp.com/avatars/"+data.user.id+"/"+avatar+".png?size=96)";el.style.backgroundSize="cover";el.style.backgroundPosition="center"}else el.textContent=name.slice(0,1).toUpperCase()});
   return;
  }}
 }catch(e){error.textContent="Não foi possível verificar sua sessão. Atualize a página."}
 screen.hidden=false;app.hidden=true;
 button.addEventListener("click",()=>{button.disabled=true;button.style.opacity=".7";button.innerHTML="Conectando ao Discord…";location.href="/api/auth/login"});
}
initializeSolarLogin();
