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
