import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {FluentProvider, webLightTheme, Button, Card, Badge, Input, Title1, Title2, Text} from '@fluentui/react-components';
import {QueryClient, QueryClientProvider, useQuery} from '@tanstack/react-query';
import './style.css';

type Agent={name:string;version:string;owner:string;visibility:string;capabilities:string[]};
type Run={executionId:string;agent:string;teamId:string;environment:string;status:string;startedAt:string;durationMs:number|null;findingCount:number};
const api=async(path:string,team:string)=>{const r=await fetch('/api'+path,{headers:{'X-Demo-Team':team}});if(!r.ok)throw Error('API '+r.status);return r.json();};
const client=new QueryClient();
function App(){
 const [team,setTeam]=useState('backend');const [tab,setTab]=useState('Dashboard');const [selected,setSelected]=useState('');const [search,setSearch]=useState('');
 const agents=useQuery({queryKey:['agents',team],queryFn:()=>api('/agents',team)});
 const runs=useQuery({queryKey:['runs',team],queryFn:()=>api('/executions',team),refetchInterval:15000});
 const summary=useQuery({queryKey:['summary',team],queryFn:()=>api('/dashboard/summary',team)});
 const detail=useQuery({queryKey:['detail',team,selected],queryFn:()=>api('/executions/'+selected,team),enabled:!!selected});
 const list:Agent[]=agents.data?.items??[];const executions:Run[]=runs.data?.items??[];
 return <FluentProvider theme={webLightTheme}><div className="shell"><aside><h2>Enterprise Agent<br/>Platform</h2>{['Dashboard','Agent Catalog','Execution Monitor'].map(x=><Button key={x} appearance={tab===x?'primary':'subtle'} onClick={()=>{setTab(x);setSelected('')}}>{x}</Button>)}<p className="muted">Local demonstration only</p></aside><main><header><Title1>{tab}</Title1><label>Demo team <select value={team} onChange={e=>{setTeam(e.target.value);setSelected('')}}><option value="backend">Backend</option><option value="frontend">Frontend</option></select></label></header>
 {(agents.isError||runs.isError||summary.isError)&&<p role="alert">Platform API unavailable or access denied.</p>}
 {tab==='Dashboard'&&<><section className="cards">{[['Agents',summary.data?.agents],['Executions',summary.data?.executions],['Succeeded',summary.data?.succeeded],['Failed',summary.data?.failed]].map(([k,v])=><Card key={String(k)}><Text>{k}</Text><Title2>{v??'...'}</Title2></Card>)}</section><p>Metrics are scoped to the selected demo team. Refresh to update.</p><Button onClick={()=>{summary.refetch();runs.refetch();agents.refetch()}}>Refresh</Button></>}
 {tab==='Agent Catalog'&&<><Input aria-label="Search agents" placeholder="Search agents" value={search} onChange={(_,d)=>setSearch(d.value)}/><section className="grid">{list.filter(a=>a.name.includes(search)).map(a=><Card key={a.name}><Title2>{a.name}</Title2><p>Version {a.version} · {a.owner}</p><Badge>{a.visibility}</Badge><p>{a.capabilities.join(', ')}</p></Card>)}</section>{!list.length&&<p>No agents available.</p>}</>}
 {tab==='Execution Monitor'&&<><Button onClick={()=>runs.refetch()}>Refresh executions</Button><div className="tableWrap"><table><thead><tr><th>Execution</th><th>Agent</th><th>Status</th><th>Environment</th><th>Findings</th><th>Details</th></tr></thead><tbody>{executions.map(e=><tr key={e.executionId}><td>{e.executionId.slice(0,8)}</td><td>{e.agent}</td><td><Badge>{e.status}</Badge></td><td>{e.environment}</td><td>{e.findingCount}</td><td><Button size="small" onClick={()=>setSelected(e.executionId)}>Open</Button></td></tr>)}</tbody></table></div>{!executions.length&&<p>No executions yet. Run an agent via MCP or API.</p>}{selected&&<Card className="details"><Title2>Execution details</Title2>{detail.isLoading?<p>Loading...</p>:detail.isError?<p role="alert">Details unavailable</p>:<><p>ID: {selected}</p><p>Status: {detail.data?.status}</p><p>Standards digest: {detail.data?.standardsSnapshot?.digest}</p><h3>Findings</h3>{(detail.data?.result?.findings??[]).map((f:any,i:number)=><p key={i}><strong>{f.ruleId} ({f.severity})</strong>: {f.message} · {f.file}:{f.line}</p>)}{!(detail.data?.result?.findings??[]).length&&<p>No findings</p>}</>}</Card>}</>}
 </main></div></FluentProvider>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={client}><App/></QueryClientProvider></React.StrictMode>);
