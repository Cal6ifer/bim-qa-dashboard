(function(root, factory) { const api=factory(); if(typeof module==='object' && module.exports) module.exports=api; else root.BimQA=api; })(typeof globalThis !== 'undefined' ? globalThis : this, function(){
'use strict';
const LIMIT=20000, MAX_TEXT=2000;
function obj(x){return x!==null && typeof x==='object' && !Array.isArray(x)}
function requireThat(ok, msg){if(!ok)throw new Error(msg)}
function nat(x){return Number.isSafeInteger(x)&&x>=0}
function list(x,n){requireThat(Array.isArray(x)&&x.length<=LIMIT,`${n}: expected array with at most ${LIMIT} entries`);return x}
function str(x){requireThat(typeof x==='string'&&x.length<=MAX_TEXT,'Expected short text');return x}
function key(x){return list(x,'key').map(str).join(' / ')}
function label(x){return x===undefined || x===null?'—':String(x).slice(0,MAX_TEXT)}
function row(source, level, code, location, details, before='',after=''){return {source,level,code,location,details,before,after}}
function normalize(r,name='Report'){
 requireThat(obj(r)&&r.schema_version===1,'Unsupported report schema; expected version 1');
 let rows=[],metrics=[],status;
 if(Array.isArray(r.issues)&&obj(r.issue_counts)){
  requireThat(['pass','warn','fail'].includes(r.status),'Invalid survey status');
  for(const k of ['valid_numeric_points','rejected_rows','duplicate_xy_groups','conflicting_elevation_groups'])requireThat(nat(r[k]),`Invalid survey count: ${k}`);
  for(const i of list(r.issues,'issues')){requireThat(obj(i)&&['error','warning'].includes(i.severity),'Invalid survey issue');const loc=Array.isArray(i.rows)?list(i.rows,'rows').map(label).join(', '):label(i.row);rows.push(row(name,i.severity,str(i.code),`Rows ${loc}`,str(i.message)+(Number.isFinite(i.x)&&Number.isFinite(i.y)?` · X ${i.x}, Y ${i.y}`:'')))}
  const errors=rows.filter(x=>x.level==='error').length,warnings=rows.length-errors;
  requireThat(r.issue_counts.error===errors&&r.issue_counts.warning===warnings,'Survey issue counts do not match items');requireThat(r.status===(errors?'fail':warnings?'warn':'pass'),'Survey status does not match findings');
  metrics=[['Points',r.valid_numeric_points],['Rejected',r.rejected_rows],['Duplicate XY groups',r.duplicate_xy_groups],['Elevation conflicts',r.conflicting_elevation_groups]];
  if(r.boundary_counts!==null && r.boundary_counts!==undefined){const b=r.boundary_counts;requireThat(obj(b)&&['inside','edge','outside'].every(k=>nat(b[k])),'Invalid boundary counters');metrics.push(['Inside',b.inside],['On boundary',b.edge],['Outside',b.outside]);}
  status=r.status;return {kind:'survey',name,status,rows,metrics};
 }
 if(Array.isArray(r.errors)&&Array.isArray(r.key_columns)&&['same','different','invalid'].includes(r.status)){
  list(r.key_columns,'key_columns').map(str);
  for(const e of list(r.errors,'errors')){requireThat(obj(e),'Invalid schedule error');rows.push(row(name,'error',label(e.code||'invalid_input'),label(e.line||e.row||e.file||e.source||'Input'),label(e.message||e.detail||JSON.stringify(e))))}
  if(r.status!=='invalid'){
    requireThat(obj(r.summary)&&obj(r.schema_changes),'Missing schedule summary');
    for(const k of ['added','removed','changed','unchanged','old_rows','new_rows'])requireThat(nat(r.summary[k]),`Invalid schedule count ${k}`);
    for(const cat of ['added','removed']){const entries=list(r[cat],cat);requireThat(entries.length===r.summary[cat],`${cat} count mismatch`);for(const e of entries){requireThat(obj(e),'Invalid key record');rows.push(row(name,cat,cat,key(e.key),cat==='added'?'New element':'Removed element'))}}
    const changed=list(r.changed,'changed');requireThat(changed.length===r.summary.changed,'Changed count mismatch');
    for(const e of changed){requireThat(obj(e),'Invalid changed row');const k=key(e.key);for(const f of list(e.fields,'fields')){requireThat(obj(f)&&rows.length<LIMIT,'Invalid or oversized field records');rows.push(row(name,'changed','changed',k,str(f.column),str(f.old),str(f.new)))}}
    for(const c of ['added_columns','removed_columns'])for(const v of list(r.schema_changes[c],c))rows.push(row(name,c==='added_columns'?'added':'removed',c,'Schema',str(v)));
    metrics=[['Old rows',r.summary.old_rows],['New rows',r.summary.new_rows],['Added',r.summary.added],['Removed',r.summary.removed],['Changed keys',r.summary.changed],['Unchanged',r.summary.unchanged]];
  }else requireThat(rows.length>0,'Invalid schedule must describe an error');
  return {kind:'schedule',name,status:r.status,rows,metrics};
 }
 throw new Error('Unsupported report type. Use SiteSurveyCheck or BIM Schedule Diff JSON schema v1.');
}
function filterRows(reports,level='all',query=''){const needle=String(query).trim().toLowerCase();return reports.flatMap(r=>r.rows).filter(r=>(level==='all'||r.level===level)&&(!needle||Object.values(r).some(v=>String(v).toLowerCase().includes(needle))));}
function csvCell(v){let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function toCSV(rows){const cols=['source','level','code','location','details','before','after'];return [cols.join(','),...rows.map(r=>cols.map(c=>csvCell(r[c])).join(','))].join('\r\n')+'\r\n';}
return {normalize,filterRows,toCSV,LIMIT};
});
