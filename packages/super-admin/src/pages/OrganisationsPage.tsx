import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuthStore } from '../store/auth';
import { Eye, EyeOff, Search, XCircle } from 'lucide-react';

interface Organization {
  _id: string; name: string; code: string; status: string;
  subscription: { mode: string; rate: number };
  ownerUserId?: { _id: string; firstName: string; lastName: string };
  updatedAt?: string; createdAt: string;
}

export default function OrganisationsPage() {
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [orgDetail, setOrgDetail] = useState<any>(null);
  const [detailTab, setDetailTab] = useState<'overview'|'staff'|'customers'|'features'>('overview');
  const [staffList, setStaffList] = useState<any[]>([]);
  const [customerList, setCustomerList] = useState<any[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [orgFeatures, setOrgFeatures] = useState<any[]>([]);
  const [featureCatalog, setFeatureCatalog] = useState<any[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [fetchedOnce, setFetchedOnce] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const sortedOrgs = useMemo(() => [...orgs].sort((a,b)=>new Date(b.updatedAt||b.createdAt).getTime()-new Date(a.updatedAt||a.createdAt).getTime()),[orgs]);

  const filteredOrgs = useMemo(()=>{
    let list = sortedOrgs;
    if (statusFilter!=='all') list=list.filter(o=>o.status===statusFilter);
    if (searchQuery){const q=searchQuery.toLowerCase();list=list.filter(o=>o.name.toLowerCase().includes(q)||o.code.toLowerCase().includes(q))}
    return list;
  },[sortedOrgs,searchQuery,statusFilter]);

  useEffect(()=>{if(!token){navigate('/login');return}loadOrgs()},[token]);

  useEffect(()=>{
    if(!fetchedOnce&&orgs.length>0){
      const orgId=searchParams.get('org'),tab=searchParams.get('tab');
      if(orgId&&tab){const org=orgs.find((o:Organization)=>o._id===orgId);if(org){viewOrg(org);setTimeout(()=>setDetailTab(tab as any),200)}}
      setFetchedOnce(true)
    }
  },[orgs,fetchedOnce,searchParams]);

  const loadOrgs=async()=>{setLoading(true);try{const{data:res}=await apiClient.get('/organizations');setOrgs(res.data||[])}catch(err:any){setError(err.response?.data?.error?.message||'Failed')}finally{setLoading(false)}};

  const viewOrg=async(org:Organization)=>{
    setSelectedOrg(org);try{
      const{data}=await apiClient.get(`/organizations/${org._id}`);setOrgDetail(data.data);
      const staffRes=await apiClient.get(`/organizations/${org._id}/staff`).catch(()=>({data:{data:[]}}));setStaffList(staffRes.data.data||[]);
      const custRes=await apiClient.get(`/organizations/${org._id}/customers`).catch(()=>({data:{data:[]}}));setCustomerList(custRes.data.data||[]);
      try{const[featRes,catRes]=await Promise.all([apiClient.get(`/organizations/${org._id}/features`),apiClient.get('/features/catalog')]);setOrgFeatures(featRes.data.data||[]);setFeatureCatalog(catRes.data.data?.features||[])}catch{setOrgFeatures([]);setFeatureCatalog([])}
    }catch{setOrgDetail(org)}
  };

  const changeStatus=async(orgId:string,newStatus:string)=>{try{await apiClient.patch(`/organizations/${orgId}/status`,{status:newStatus});loadOrgs();if(selectedOrg){const{data}=await apiClient.get(`/organizations/${orgId}`);setOrgDetail(data.data)}}catch(err:any){alert(err.response?.data?.error?.message||'Failed')}};
  const archiveOrg=async(orgId:string)=>{if(!confirm('Archive this organization?'))return;await changeStatus(orgId,'archived')};
  const impersonateOwner=async(orgId:string)=>{
    const w=window.open('about:blank','_blank');
    try{const{data}=await apiClient.post(`/organizations/${orgId}/impersonate`);
      if(w)w.location.href=`http://localhost:5174${data.data.redirectTo||'/dashboard'}`;
      else window.open(`http://localhost:5174${data.data.redirectTo||'/dashboard'}`,'_blank');
    }catch(err:any){if(w)w.close();alert(err.response?.data?.error?.message||'Failed')}
  };

  const statusBadge=(status:string)=>{const colors:Record<string,string>={lead:'bg-purple-500/20 text-purple-400',onboarded:'bg-green-500/20 text-green-400',paused:'bg-yellow-500/20 text-yellow-400',archived:'bg-gray-500/20 text-gray-400'};return<span className={`px-2 py-0.5 text-xs rounded-full border ${colors[status]}`}>{status}</span>};

  if(loading)return<div className="min-h-screen bg-bg-void flex items-center justify-center text-text-tertiary">Loading...</div>;

  return(
    <div className="p-6 max-w-7xl mx-auto">
      {error&&<div className="bg-error/10 border border-error/20 text-error text-sm rounded-md px-4 py-3 mb-4">{error}</div>}
      {!selectedOrg&&(<>
        <div className="flex justify-between mb-6"><h2 className="text-2xl font-bold text-text-primary">Organisations ({filteredOrgs.length})</h2><button onClick={()=>navigate('/organisations/new')} className="px-4 py-2 rounded-md bg-gradient-to-br from-primary to-primary-hover text-white text-sm font-medium hover:shadow-glow-primary transition-all">+ Add Organization</button></div>
        <div className="flex flex-col md:flex-row gap-3 mb-6"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary"/><input value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Search by name or code..." className="w-full h-10 pl-10 pr-10 rounded-md bg-bg-deep border border-glass-border text-text-primary text-sm placeholder:text-text-tertiary focus:outline-none focus:border-primary"/>{searchQuery&&<button onClick={()=>setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white p-0.5"><XCircle className="w-4 h-4"/></button>}</div><div className="flex gap-2">{['all','lead','onboarded','paused','archived'].map(s=>(<button key={s} onClick={()=>setStatusFilter(s)} className={`px-3 py-1.5 text-xs rounded-md capitalize border ${statusFilter===s?'bg-primary/20 text-primary border-primary/30':'border-glass-border text-text-secondary hover:text-text-primary'}`}>{s==='all'?'All':s==='onboarded'?'Live':s}</button>))}</div></div>
        {orgs.length===0?(<div className="bg-glass-light border border-glass-border rounded-lg p-12 text-center"><p className="text-text-tertiary mb-4">No organizations yet</p><button onClick={()=>navigate('/organisations/new')} className="px-4 py-2 rounded-md bg-primary text-white text-sm">Create Your First Organization</button></div>):filteredOrgs.length===0?(<div className="text-center py-8 text-text-tertiary">No organizations match your filters</div>):(<div className="grid gap-3">{filteredOrgs.map(org=>(<div key={org._id} className="bg-glass-medium border border-glass-border rounded-lg p-4 hover:border-glass-border-hover transition-all"><div className="flex items-center justify-between"><div className="flex-1"><div className="flex items-center gap-3 mb-1"><h3 className="text-lg font-semibold text-text-primary">{org.name}</h3>{statusBadge(org.status)}</div><p className="text-sm text-text-secondary">{org.code} · {org.subscription.mode} · ₹{org.subscription.rate}</p></div><div className="flex items-center gap-2"><button onClick={()=>viewOrg(org)} className="px-3 py-1.5 text-xs rounded-md bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30">View</button><button onClick={()=>navigate(`/organisations/${org._id}/edit`)} className="px-3 py-1.5 text-xs rounded-md bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30">Edit</button><button onClick={()=>impersonateOwner(org._id)} className="px-3 py-1.5 text-xs rounded-md bg-purple-500/20 text-purple-400 border border-purple-500/30 hover:bg-purple-500/30">⚡Login</button>{org.status!=='archived'&&<button onClick={()=>archiveOrg(org._id)} className="px-3 py-1.5 text-xs rounded-md bg-error/20 text-error border border-error/30 hover:bg-error/30">Archive</button>}</div></div></div>))}</div>)}
      </>)}
      {selectedOrg&&orgDetail&&(<div>
        <button onClick={()=>{setSelectedOrg(null);setOrgDetail(null)}} className="text-sm text-text-link mb-4 block">← Back to Organizations</button>
        <div className="bg-glass-medium border border-glass-border rounded-xl p-6 mb-4">
          <div className="flex justify-between items-start mb-4"><div><h2 className="text-2xl font-bold text-text-primary">{orgDetail.name}</h2><p className="text-text-secondary">{orgDetail.code} · {orgDetail.subscription?.mode} · ₹{orgDetail.subscription?.rate}</p></div><div className="flex gap-2">{statusBadge(orgDetail.status)}<button onClick={()=>impersonateOwner(orgDetail._id)} className="px-3 py-1.5 text-xs rounded-md bg-purple-500/20 text-purple-400 border border-purple-500/30">⚡ Login as Owner</button></div></div>
          <div className="flex gap-2 mb-4"><span className="text-xs text-text-tertiary">Status:</span>{['lead','onboarded','paused'].map(s=>(<button key={s} onClick={()=>changeStatus(orgDetail._id,s)} disabled={orgDetail.status===s} className={`px-3 py-1 text-xs rounded-md border ${orgDetail.status===s?'bg-primary/20 text-primary border-primary/30':'bg-glass-light text-text-secondary border-glass-border hover:border-glass-border-hover'}`}>{s==='lead'?'Demo':s==='onboarded'?'Live':'Pause'}</button>))}{orgDetail.status!=='archived'&&<button onClick={()=>archiveOrg(orgDetail._id)} className="px-3 py-1 text-xs rounded-md bg-error/20 text-error border border-error/30">Archive</button>}</div>
          <div className="flex gap-2 border-b border-glass-border pb-3 mb-4">{(['overview','staff','customers','features'] as const).map(t=>(<button key={t} onClick={()=>setDetailTab(t)} className={`px-3 py-1 text-sm rounded-md capitalize ${detailTab===t?'bg-primary/20 text-primary':'text-text-secondary hover:text-text-primary'}`}>{t}</button>))}</div>
          {detailTab==='overview'&&(<div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-text-tertiary mr-2">Name:</span><span className="text-text-primary">{orgDetail.name}</span></div>
            <div><span className="text-text-tertiary mr-2">Code:</span><span className="text-text-primary">{orgDetail.code}</span></div>
            <div><span className="text-text-tertiary mr-2">Status:</span><span className="text-text-primary">{orgDetail.status}</span></div>
            <div><span className="text-text-tertiary mr-2">Subscription:</span><span className="text-text-primary">{orgDetail.subscription?.mode} · ₹{orgDetail.subscription?.rate}</span></div>
            <div><span className="text-text-tertiary mr-2">Owner:</span><span className="text-text-primary">{orgDetail.ownerUserId?.firstName} {orgDetail.ownerUserId?.lastName}</span></div>
            <div><span className="text-text-tertiary mr-2">Email:</span><span className="text-text-primary">{orgDetail.ownerEmail||orgDetail.meta?.ownerEmail||'—'}</span></div>
            <div><span className="text-text-tertiary mr-2">Phone:</span><span className="text-text-primary">{orgDetail.ownerUserId?.phoneHash||orgDetail.ownerUserId?.phone||'—'}</span></div>
            <div>
              <span className="text-text-tertiary mr-2">Password:</span>
              <input type={showPassword ? 'text' : 'password'} readOnly
                value="changeme123" className="text-text-primary bg-transparent border-none w-auto inline text-sm"
                style={{maxWidth:'120px'}} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-white ml-1.5 align-middle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff className="w-3.5 h-3.5 inline" /> : <Eye className="w-3.5 h-3.5 inline" />}
              </button>
            </div>
            <div><span className="text-text-tertiary mr-2">Created:</span><span className="text-text-primary">{new Date(orgDetail.createdAt).toLocaleDateString()}</span></div>
          </div>)}
          {detailTab==='staff'&&(<div><div className="flex justify-between mb-3"><h3 className="text-lg font-semibold">Staff ({staffList.length})</h3><label className="flex items-center gap-2 text-xs text-text-secondary"><input type="checkbox" checked={showArchived} onChange={e=>setShowArchived(e.target.checked)}/>Show Archived</label></div>{staffList.length===0?<p className="text-text-tertiary text-sm">No staff members</p>:staffList.map((s:any)=>(<div key={s._id} className="bg-glass-light border border-glass-border rounded-lg p-3 mb-2 flex justify-between items-center"><div><span className="text-text-primary">{s.firstName} {s.lastName}</span><span className="text-text-tertiary text-xs ml-2">{s.userType}</span></div><button onClick={async()=>{const w=window.open('about:blank','_blank');try{const r=await apiClient.post(`/staff/${s._id}/impersonate`);if(w)w.location.href=`http://localhost:5176/?token=${r.data.data.token}`;else window.open(`http://localhost:5176/?token=${r.data.data.token}`,'_blank')}catch(err:any){if(w)w.close();alert('Failed')}}} className="text-xs text-purple-400 hover:text-purple-300">⚡ Login</button></div>))}</div>)}
          {detailTab==='customers'&&(<div><div className="flex justify-between mb-3"><h3 className="text-lg font-semibold">Customers ({customerList.length})</h3><label className="flex items-center gap-2 text-xs text-text-secondary"><input type="checkbox" checked={showArchived} onChange={e=>setShowArchived(e.target.checked)}/>Show Archived</label></div>{customerList.length===0?<p className="text-text-tertiary text-sm">No customers</p>:customerList.map((c:any)=>(<div key={c._id} className="bg-glass-light border border-glass-border rounded-lg p-3 mb-2 flex justify-between items-center"><div><span className="text-text-primary">{c.firstName} {c.lastName}</span></div><button onClick={async()=>{const w=window.open('about:blank','_blank');try{const r=await apiClient.post(`/customers/${c._id}/impersonate`);if(w)w.location.href=`http://localhost:5177/?token=${r.data.data.token}`;else window.open(`http://localhost:5177/?token=${r.data.data.token}`,'_blank')}catch(err:any){if(w)w.close();alert('Failed')}}} className="text-xs text-purple-400 hover:text-purple-300">⚡ Login</button></div>))}</div>)}
          {detailTab==='features'&&(<div><div className="flex justify-between items-center mb-3"><h3 className="text-lg font-semibold">Features ({orgFeatures.filter((f:any)=>f.enabled).length} enabled of {featureCatalog.length})</h3><button onClick={()=>navigate(`/organisations/${selectedOrg._id}/features`)} className="px-4 py-2 rounded-md bg-primary text-white text-sm">Manage Features</button></div>{featureCatalog.length===0?<p className="text-text-tertiary text-sm">Loading feature catalog...</p>:<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">{featureCatalog.map((cat:any)=>{const orgFeat=orgFeatures.find((f:any)=>f.featureKey===cat.key);const isEnabled=orgFeat?.enabled??false;return(<div key={cat.key} className={`p-3 rounded-xl border transition-all ${isEnabled?'bg-blue-600/10 border-blue-500/40':'bg-deep/50 border-glass-border opacity-60'}`}><div className="flex items-start justify-between mb-1.5"><span className={`text-sm font-medium ${isEnabled?'text-white':'text-gray-400'}`}>{cat.name}</span><span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${cat.tier==='basic'?'bg-emerald-500/20 text-emerald-400 border-emerald-500/30':cat.tier==='professional'?'bg-blue-500/20 text-blue-400 border-blue-500/30':'bg-purple-500/20 text-purple-400 border-purple-500/30'}`}>{cat.tier}</span></div><p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{cat.description}</p></div>)})}</div>}</div>)}
        </div>
      </div>)}
    </div>
  );
}