import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Activity, ArrowUpRight, Bell, ChevronDown, CircleHelp, Command, Crown, FileClock, Gauge, LayoutDashboard, LogIn, Menu, ShieldCheck, Sun, Users, X } from "lucide-react";

const navigation = [
  { id: "overview", label: "Visão geral", icon: LayoutDashboard },
  { id: "team", label: "Equipe", icon: Users },
  { id: "performance", label: "Desempenho", icon: Gauge },
  { id: "records", label: "Registros", icon: FileClock },
];

function Brand() {
  return <div className="solar-brand"><div className="solar-mark"><Sun size={21} strokeWidth={1.8} /></div><div><strong>SOLAR<span>TRADES</span></strong><small>STAFF PORTAL</small></div></div>;
}

function Sidebar({ active, onSelect, open, onClose }) {
  return <aside className={`solar-sidebar ${open ? "is-open" : ""}`}>
    <div className="sidebar-top"><Brand /><button className="icon-button mobile-close" onClick={onClose} aria-label="Fechar menu"><X size={18}/></button></div>
    <div className="workspace-switch"><div className="workspace-avatar">S</div><div><strong>Solar Trades</strong><small>Espaço da equipe</small></div><ChevronDown size={15}/></div>
    <div className="nav-caption">WORKSPACE</div>
    <nav className="solar-nav">{navigation.map(item => { const Icon = item.icon; return <button key={item.id} className={active === item.id ? "nav-item active" : "nav-item"} onClick={() => { onSelect(item.id); onClose(); }}><Icon size={17}/><span>{item.label}</span>{item.id === "overview" && <i/>}</button>; })}</nav>
    <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><div><strong>Precisa de ajuda?</strong><small>Consulte as orientações da Staff.</small></div><ArrowUpRight size={14}/></div><div className="sidebar-foot"><span className="status-dot"/> Sistema em preparação <span className="version">v0.1</span></div></div>
  </aside>;
}

function StatCard({ label, value, note, icon: Icon }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={17}/></div></div><strong className="stat-value">{value}</strong><div className="stat-note">{note}</div></article>;
}

function Overview() {
  return <>
    <div className="welcome-row"><div><div className="eyebrow"><span/> CENTRAL DE OPERAÇÕES</div><h1>Bom te ver por aqui.</h1><p>Um espaço reservado para organizar, acompanhar e fortalecer a equipe Solar.</p></div><div className="date-chip"><span className="date-dot"/> AMBIENTE STAFF</div></div>
    <div className="stats-grid"><StatCard label="Membros da equipe" value="—" note="Aguardando conexão com Discord" icon={Users}/><StatCard label="Metas concluídas" value="—" note="Dados do Kaito pendentes" icon={Gauge}/><StatCard label="Registros recentes" value="—" note="Integração ainda não ativada" icon={FileClock}/><StatCard label="Status da central" value="Preparação" note="Primeira versão visual" icon={Activity}/></div>
    <div className="content-grid"><section className="panel main-panel"><div className="panel-heading"><div><span className="eyebrow">ACOMPANHAMENTO</span><h2>Visão da equipe</h2></div><span className="subtle-pill">EM CONFIGURAÇÃO</span></div><div className="empty-state"><div className="empty-symbol"><Users size={22}/></div><strong>Os dados da Solar vão aparecer aqui.</strong><p>Esta área será conectada ao Kaito para mostrar informações reais, sem números fictícios.</p></div></section><section className="panel side-panel"><div className="panel-heading"><div><span className="eyebrow">ATUALIZAÇÕES</span><h2>Central de avisos</h2></div><Bell size={17} className="muted-icon"/></div><div className="notice-item"><span className="notice-line"/><div><strong>Estrutura inicial criada</strong><p>O visual da Solar Staff está em construção.</p><small>AGORA</small></div></div><div className="notice-item"><span className="notice-line dim"/><div><strong>Próxima etapa</strong><p>Conectar a autenticação e validar os cargos do Discord.</p><small>PLANEJADO</small></div></div></section></div>
    <section className="panel quick-panel"><div><span className="eyebrow">ACESSO RÁPIDO</span><h2>O essencial da operação, em um só lugar.</h2><p>As áreas serão liberadas conforme as permissões de cada cargo.</p></div><div className="quick-links"><div><ShieldCheck size={18}/><span>Permissões por cargo</span></div><div><Command size={18}/><span>Integração com Kaito</span></div><div><Crown size={18}/><span>Hierarquia Solar</span></div></div></section>
  </>;
}

function PlaceholderSection({ active }) {
  const item = navigation.find(entry => entry.id === active) || navigation[0];
  const Icon = item.icon;
  return <section className="panel section-placeholder"><div className="empty-symbol"><Icon size={24}/></div><span className="eyebrow">MÓDULO SOLAR</span><h1>{item.label}</h1><p>Esta área faz parte do planejamento da Solar Staff. Vamos conectá-la aos dados reais do Kaito e às permissões da equipe.</p><span className="subtle-pill">MÓDULO PLANEJADO</span></section>;
}

export default function StaffDashboard() {
  const [active, setActive] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin, logout } = useAuth();
  return <div className="solar-app"><div className="mobile-bar"><button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><Menu size={20}/></button><Brand/><span className="mobile-status"/></div><Sidebar active={active} onSelect={setActive} open={menuOpen} onClose={() => setMenuOpen(false)}/>{menuOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMenuOpen(false)}/>}<main className="solar-main"><header className="topbar"><div className="breadcrumb">Solar Trades <span>/</span> <strong>{navigation.find(item => item.id === active)?.label || "Visão geral"}</strong></div><div className="topbar-actions"><span className="secure-label"><ShieldCheck size={15}/> ÁREA RESTRITA</span><div className="profile-chip"><div className="profile-avatar">{isAuthenticated ? (user?.full_name || user?.email || "S").slice(0,1).toUpperCase() : "S"}</div><div><strong>{isAuthenticated ? (user?.full_name || "Membro") : "Acesso Staff"}</strong><small>{isAuthenticated ? "Sessão Base44" : "Autenticação pendente"}</small></div>{isAuthenticated ? <button className="text-button" onClick={logout}>Sair</button> : <button className="login-button" onClick={navigateToLogin} disabled={isLoadingAuth}><LogIn size={14}/> Entrar</button>}</div></div></header><div className="page-content">{active === "overview" ? <Overview/> : <PlaceholderSection active={active}/>}<footer className="solar-footer"><span>© 2026 SOLAR TRADES</span><span>FEITO PARA QUEM FAZ A SOLAR ACONTECER <Sun size={12}/></span></footer></div></main></div>;
}