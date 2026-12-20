const API='https://pokeapi.co/api/v2';
const FRENCH_NAMES_CSV='https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon_species_names.csv';
const TYPES=['normal','fire','water','electric','grass','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy'];
const TYPE_FR={normal:'Normal',fire:'Feu',water:'Eau',electric:'Électrik',grass:'Plante',ice:'Glace',fighting:'Combat',poison:'Poison',ground:'Sol',flying:'Vol',psychic:'Psy',bug:'Insecte',rock:'Roche',ghost:'Spectre',dragon:'Dragon',dark:'Ténèbres',steel:'Acier',fairy:'Fée'};
const COLORS={normal:'#9299a5',fire:'#ef7048',water:'#4c9de8',electric:'#e8bb32',grass:'#65ad5a',ice:'#6dbfc5',fighting:'#c45c50',poison:'#a56ab2',ground:'#c49b52',flying:'#849cda',psychic:'#e36d9a',bug:'#9aab42',rock:'#a99462',ghost:'#7765a5',dragon:'#6b69d4',dark:'#665d5a',steel:'#8297a8',fairy:'#d88ab4'};
const GENS=[ [1,151],[152,251],[252,386],[387,493],[494,649],[650,721],[722,809],[810,905],[906,1025] ];
const COLOR_FR={black:'Noir',blue:'Bleu',brown:'Marron',gray:'Gris',green:'Vert',pink:'Rose',purple:'Violet',red:'Rouge',white:'Blanc',yellow:'Jaune'};

const COLOR_ORDER=Object.keys(COLOR_FR);
// Espèces possédant au moins une Méga-Évolution officielle (formes X/Y/Z comprises).
// Les identifiants sont les numéros du Pokédex national.
const MEGA_FORMS={
  3:['Méga-Florizarre'], 6:['Méga-Dracaufeu X','Méga-Dracaufeu Y'], 9:['Méga-Tortank'],
  15:['Méga-Dardargnan'], 18:['Méga-Roucarnage'], 26:['Méga-Raichu X','Méga-Raichu Y'],
  36:['Méga-Mélodelfe'], 65:['Méga-Alakazam'], 71:['Méga-Boustiflor'], 94:['Méga-Ectoplasma'],
  115:['Méga-Kangourex'], 121:['Méga-Staross'], 127:['Méga-Scarabrute'], 130:['Méga-Léviator'],
  142:['Méga-Aéroptéryx'], 149:['Méga-Dracolosse'], 150:['Méga-Mewtwo X','Méga-Mewtwo Y'],
  154:['Méga-Méganium'], 160:['Méga-Aligatueur'], 181:['Méga-Pharamp'], 208:['Méga-Steelix'],
  212:['Méga-Cizayox'], 214:['Méga-Scarhino'], 227:['Méga-Airmure'], 229:['Méga-Démolosse'],
  248:['Méga-Tyranocif'], 254:['Méga-Jungko'], 257:['Méga-Braségali'], 260:['Méga-Laggron'],
  282:['Méga-Gardevoir'], 302:['Méga-Ténéfix'], 303:['Méga-Mysdibule'], 306:['Méga-Galeking'],
  308:['Méga-Charmina'], 310:['Méga-Élecsprint'], 319:['Méga-Sharpedo'], 323:['Méga-Camérupt'],
  334:['Méga-Altaria'], 354:['Méga-Branette'], 358:['Méga-Éoko'], 359:['Méga-Absol','Méga-Absol Z'],
  362:['Méga-Oniglali'], 373:['Méga-Drattak'], 376:['Méga-Métalosse'], 380:['Méga-Latias'],
  381:['Méga-Latios'], 384:['Méga-Rayquaza'], 398:['Méga-Étouraptor'], 428:['Méga-Lockpin'],
  445:['Méga-Carchacrok','Méga-Carchacrok Z'], 448:['Méga-Lucario','Méga-Lucario Z'], 460:['Méga-Blizzaroi'],
  475:['Méga-Gallame'], 478:['Méga-Momartik'], 485:['Méga-Heatran'], 491:['Méga-Darkrai'],
  500:['Méga-Roitiflam'], 530:['Méga-Minotaupe'], 531:['Méga-Nanméouïe'], 545:['Méga-Scolipède'],
  560:['Méga-Scrafty'], 604:['Méga-Ohmassacre'], 609:['Méga-Lugulabre'], 623:['Méga-Golemastoc'],
  652:['Méga-Blindépique'], 655:['Méga-Goupelin'], 658:['Méga-Amphinobi'], 668:['Méga-Pyroar'],
  670:['Méga-Floette'], 678:['Méga-Mistigrix'], 687:['Méga-Sepiatroce'], 689:['Méga-Golgopathe'],
  691:['Méga-Kravarech'], 701:['Méga-Kungfouine'], 718:['Méga-Zygarde'], 719:['Méga-Diancie'],
  740:['Méga-Crabominable'], 768:['Méga-Sarmuraï'], 780:['Méga-Draïeul'], 801:['Méga-Magearna'],
  807:['Méga-Zeraora'], 870:['Méga-Faïblitz'], 952:['Méga-Scovilain'], 970:['Méga-Glimmora'],
  978:['Méga-Tatsugiri'], 998:['Méga-Baxcalibur']
};

const $=s=>document.querySelector(s);
const grid=$('#grid'), search=$('#search'), generation=$('#generation'), sort=$('#sort'), stage=$('#stage'), count=$('#resultCount'), status=$('#status'), empty=$('#empty'), more=$('#loadMore');
let pokemon=[], nameById=new Map(), typeById=new Map(), selectedTypes=new Set(), page=1, filtered=[], stageCache=new Map(), speciesCache=new Map(), evoCache=new Map(), colorCache=new Map(), legendaryCache=new Map(), filterToken=0, busyStage=false;
const PAGE_SIZE=60;
function typeName(t){return TYPE_FR[t]||t}
function displayName(p){return nameById.get(p.id)||p.name.replace(/-/g,' ')}
function parseCsvLine(line){const out=[];let value='',quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='\"'){if(quoted&&line[i+1]==='\"'){value+='\"';i++}else quoted=!quoted}else if(c===','&&!quoted){out.push(value);value=''}else value+=c}out.push(value);return out}
async function loadFrenchNames(){const response=await fetch(FRENCH_NAMES_CSV);if(!response.ok)throw new Error('CSV français indisponible');const text=await response.text();const lines=text.trim().split(/\r?\n/);const headers=parseCsvLine(lines.shift());const idCol=headers.indexOf('pokemon_species_id'),langCol=headers.indexOf('local_language_id'),nameCol=headers.indexOf('name');for(const line of lines){const row=parseCsvLine(line);if(Number(row[langCol])===5)nameById.set(Number(row[idCol]),row[nameCol])}if(nameById.size<900)throw new Error('Noms français incomplets')} 
function genOf(id){return GENS.findIndex(([a,b])=>id>=a&&id<=b)+1}
function typeIdFromUrl(url){return Number(url.match(/\/pokemon\/(\d+)\/?$/)?.[1]||0)}
function setStatus(t){status.textContent=t}
function makeTypeButtons(){const host=$('#typeList');host.innerHTML=TYPES.map(t=>`<button class="type-chip" type="button" data-type="${t}" style="background:${COLORS[t]}">${typeName(t).toUpperCase()}</button>`).join('');host.addEventListener('click',e=>{const b=e.target.closest('[data-type]');if(!b)return;const t=b.dataset.type;if(selectedTypes.has(t))selectedTypes.delete(t);else selectedTypes.add(t);b.classList.toggle('active',selectedTypes.has(t));applyFilters()})}
async function fetchJson(url){const r=await fetch(url);if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()}
async function init(){makeTypeButtons();
  const [listResult,...results]=await Promise.all([fetchJson(`${API}/pokemon?limit=1025`),...TYPES.map(t=>fetchJson(`${API}/type/${t}`).catch(()=>null)),loadFrenchNames().then(()=>true).catch(err=>{console.warn('Noms français indisponibles',err);return false})]);
  const typeResults=results.slice(0,TYPES.length);const frenchReady=results[TYPES.length];
  pokemon=listResult.results.map((p,i)=>({id:i+1,name:p.name,url:p.url}));
  typeResults.forEach((data,idx)=>{if(!data)return;data.pokemon.forEach(p=>{const id=typeIdFromUrl(p.pokemon.url);if(!id||id>1025)return;if(!typeById.has(id))typeById.set(id,[]);typeById.get(id).push(TYPES[idx])})});
  setStatus(frenchReady?'Base française chargée · 1 025 Pokémon':'Base chargée · noms anglais en secours');applyFilters();
}
function currentMatches(){const q=search.value.trim().toLocaleLowerCase('fr');const g=generation.value;const dual=$('#dualOnly').checked;const single=$('#singleOnly').checked;const matchAll=$('#matchAll').checked;
 return pokemon.filter(p=>{if(q&&!displayName(p).toLocaleLowerCase('fr').includes(q)&&!p.name.toLocaleLowerCase('fr').includes(q)&&!String(p.id).includes(q.replace(/^#/,'').trim()))return false;if(g!=='all'&&genOf(p.id)!==Number(g))return false;const ts=typeById.get(p.id)||[];if(dual&&ts.length<2)return false;if(single&&ts.length!==1)return false;if(selectedTypes.size){const has=[...selectedTypes].filter(t=>ts.includes(t)).length;if(matchAll?has!==selectedTypes.size:has===0)return false}return true})}
async function ensureColors(items){let done=0;await poolMap(items,18,async p=>{if(colorCache.has(p.id))return;const sp=await getSpecies(p.id);colorCache.set(p.id,sp?.color?.name||'unknown');done++;if(done%50===0)setStatus(`Chargement des couleurs… ${done}/${items.length}`)});}
async function applyFilters(){const token=++filterToken;page=1;filtered=currentMatches();const st=stage.value;try{if($('#legendaryOnly').checked){setStatus('Identification des Pokémon légendaires…');await ensureLegendary(filtered);if(token!==filterToken)return;filtered=filtered.filter(p=>legendaryCache.get(p.id)===true)}if($('#megaOnly').checked)filtered=filtered.filter(p=>MEGA_FORMS[p.id]);if(st!=='all'){setStatus('Calcul des lignées évolutives…');filtered=await filterByStage(Number(st));if(token!==filterToken)return;}const chosenColor=$('#color').value;const needColors=chosenColor!=='all'||sort.value==='color';if(needColors){setStatus('Récupération des couleurs Pokémon…');await ensureColors(filtered);if(token!==filterToken)return;if(chosenColor!=='all')filtered=filtered.filter(p=>colorCache.get(p.id)===chosenColor);}render()}catch(err){console.error(err);setStatus('Certaines données sont indisponibles');render()}}
async function getSpecies(id){if(!speciesCache.has(id))speciesCache.set(id,fetchJson(`${API}/pokemon-species/${id}`).catch(()=>null));return speciesCache.get(id)}
async function ensureLegendary(items){let done=0;await poolMap(items,20,async p=>{if(legendaryCache.has(p.id))return;const sp=await getSpecies(p.id);legendaryCache.set(p.id,sp?.is_legendary===true);done++;if(done%50===0)setStatus(`Vérification des espèces… ${done}/${items.length}`)})}
async function getStage(id){if(stageCache.has(id))return stageCache.get(id);const promise=(async()=>{let sp=await getSpecies(id);let depth=1,guard=0;while(sp?.evolves_from_species&&guard++<10){const url=sp.evolves_from_species.url;const parentId=Number(url.match(/pokemon-species\/(\d+)/)?.[1]);if(!parentId)break;depth++;sp=await getSpecies(parentId)}return Math.min(depth,3)})();stageCache.set(id,promise);return promise}
async function poolMap(items,limit,fn){let i=0;const workers=Array.from({length:Math.min(limit,items.length)},async()=>{while(i<items.length){const n=i++;await fn(items[n])}});await Promise.all(workers)}
async function filterByStage(target){busyStage=true;const base=filtered.slice();let done=0;const keep=new Set();await poolMap(base,12,async p=>{if(await getStage(p.id)===target)keep.add(p.id);done++;if(done%40===0)setStatus(`Analyse des évolutions… ${done}/${base.length}`)});busyStage=false;const out=base.filter(p=>keep.has(p.id));setStatus(`${out.length.toLocaleString('fr-FR')} résultat(s) · stade ${target}`);return out}
function artUrl(id){return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`}
function card(p){const ts=typeById.get(p.id)||[];return `<article class="poke-card" data-id="${p.id}" tabindex="0" role="button" aria-label="Voir ${p.name}"><div class="poke-number">#${String(p.id).padStart(4,'0')}</div><div class="poke-art"><img loading="lazy" src="${artUrl(p.id)}" alt="${p.name}" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png'"></div><h3 class="poke-name">${displayName(p)}</h3><div class="poke-types">${ts.map(t=>`<span class="type-pill" style="background:${COLORS[t]}">${typeName(t)}</span>`).join('')}</div></article>`}
function render(){count.textContent=filtered.length.toLocaleString('fr-FR');const order=sort.value;let list=filtered.slice();if(order==='desc')list.reverse();else if(order==='az')list.sort((a,b)=>displayName(a).localeCompare(displayName(b),'fr'));else if(order==='za')list.sort((a,b)=>displayName(b).localeCompare(displayName(a),'fr'));else if(order==='color')list.sort((a,b)=>(COLOR_ORDER.indexOf(colorCache.get(a.id))-COLOR_ORDER.indexOf(colorCache.get(b.id)))||a.id-b.id);const shown=list.slice(0,page*PAGE_SIZE);grid.innerHTML=shown.map(card).join('');empty.hidden=filtered.length!==0;more.hidden=shown.length>=list.length;more.textContent=`Afficher les ${Math.min(PAGE_SIZE,list.length-shown.length)} suivants`;setStatus(`${shown.length.toLocaleString('fr-FR')} / ${list.length.toLocaleString('fr-FR')} affichés`)}
function openModal(){ $('#modal').hidden=false;document.body.style.overflow='hidden'}function closeModal(){$('#modal').hidden=true;document.body.style.overflow=''}
async function showPokemon(id){const p=pokemon.find(x=>x.id===id);if(!p)return;const ts=typeById.get(id)||[];const host=$('#modalContent');host.innerHTML=`<div class="detail-top"><div class="detail-portraits"><figure><img src="${artUrl(id)}" alt="${displayName(p)}"><figcaption>Normal</figcaption></figure><figure class="shiny-portrait"><img id="shinyArtwork" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png" alt="${displayName(p)} shiny"><figcaption>✨ Shiny</figcaption></figure></div><div><div class="detail-num">N° ${String(id).padStart(4,'0')} · Génération ${genOf(id)}</div><h2 class="detail-name">${displayName(p)}</h2><div class="detail-types">${ts.map(t=>`<span class="type-pill" style="background:${COLORS[t]}">${typeName(t)}</span>`).join('')}</div></div></div><section class="dex-entry"><div class="dex-entry-label">ENTRÉE DU POKÉDEX</div><p id="dexText">Lecture de l’entrée du Pokédex…</p></section><div class="detail-info"><div class="info-box"><span>Numéro national</span><b>#${id}</b></div><div class="info-box"><span>Stade évolutif</span><b id="detailStage">Chargement…</b></div></div><h3 class="evo-title">Lignée évolutive</h3><div id="evoChain" class="evo-chain"><span class="detail-num">Recherche de la lignée…</span></div>`;openModal();
 fetchJson(`${API}/pokemon/${id}`).then(data=>{const shiny=data?.sprites?.other?.['official-artwork']?.front_shiny||data?.sprites?.front_shiny;if(shiny){const img=$('#shinyArtwork');if(img)img.src=shiny}}).catch(()=>{});
 const sp=await getSpecies(id);if(!sp){$('#dexText').textContent='Entrée du Pokédex indisponible pour le moment.';return;}const fr=nameById.get(id)||sp.names?.find(n=>n.language.name==='fr')?.name;if(fr)host.querySelector('.detail-name').textContent=fr;
 const entries=(sp.flavor_text_entries||[])
   .filter(entry=>entry.language?.name==='fr'&&entry.flavor_text?.trim());
 const preferredVersions=['legends-za','scarlet','violet','the-teal-mask','the-indigo-disk','sword','shield','brilliant-diamond','shining-pearl','legends-arceus','ultra-sun','ultra-moon','sun','moon','omega-ruby','alpha-sapphire','x','y'];
 const chosenEntry=preferredVersions
   .map(version=>entries.find(entry=>entry.version?.name===version))
   .find(Boolean)||entries[entries.length-1];
 const cleanDexText=value=>value
   .replace(/[\u0000-\u001f\u007f]+/g,' ')
   .replace(/\s+/g,' ')
   .trim();
 const dexEntry=chosenEntry
   ? cleanDexText(chosenEntry.flavor_text)
   : 'Aucune entrée française officielle n’est disponible pour ce Pokémon.';
 $('#dexText').textContent=dexEntry;
 const s=await getStage(id);$('#detailStage').textContent=s===1?'Niveau 1':s===2?'Niveau 2':'Niveau 3 ou supérieur';
 if(sp.evolution_chain?.url){const chain=await getEvolutionChain(sp.evolution_chain.url);const names=[];function walk(node,depth=1){const sid=Number(node.species.url.match(/pokemon-species\/(\d+)/)?.[1]);if(sid)names.push({id:sid,name:node.species.name,depth});node.evolves_to.forEach(n=>walk(n,depth+1))}walk(chain.chain);const baseChain=names.map((n,i)=>`${i?'<span class="detail-num">→</span>':''}<span class="evo-item"><img loading="lazy" src="${artUrl(n.id)}" alt=""><b>${nameById.get(n.id)||n.name.replace(/-/g,' ')}</b></span>`).join('');const megaForms=MEGA_FORMS[id]||[];const baseSpecies=names.find(n=>n.id===id)?.name||sp.name;const megaHtml=(await Promise.all(megaForms.map(async name=>{const suffix=/\sX$/.test(name)?'-mega-x':/\sY$/.test(name)?'-mega-y':/\sZ$/.test(name)?'-mega-z':'-mega';let image='';try{const form=await fetchJson(`${API}/pokemon/${baseSpecies}${suffix}`);image=form?.sprites?.other?.['official-artwork']?.front_default||form?.sprites?.front_default||''}catch(e){console.warn('Illustration de méga-évolution indisponible :',name)}return `<span class="detail-num">→</span><span class="evo-item evo-mega"><img loading="lazy" src="${image||artUrl(id)}" alt="${name}"><b>${name}</b></span>`}))).join('');$('#evoChain').innerHTML=(baseChain+megaHtml)||'Aucune donnée disponible'}else $('#evoChain').textContent='Aucune évolution connue';
}
async function getEvolutionChain(url){if(!evoCache.has(url))evoCache.set(url,fetchJson(url).catch(()=>null));return evoCache.get(url)}
let debounce;search.addEventListener('input',()=>{clearTimeout(debounce);debounce=setTimeout(applyFilters,180)});[generation,sort,stage,$('#color'),$('#singleOnly'),$('#dualOnly'),$('#matchAll'),$('#legendaryOnly'),$('#megaOnly')].forEach(el=>el.addEventListener('change',()=>{if(el.id==='singleOnly'&&el.checked)$('#dualOnly').checked=false;if(el.id==='dualOnly'&&el.checked)$('#singleOnly').checked=false;applyFilters()}));$('#reset').addEventListener('click',()=>{search.value='';generation.value='all';sort.value='asc';stage.value='all';$('#color').value='all';$('#singleOnly').checked=false;$('#dualOnly').checked=false;$('#matchAll').checked=false;$('#legendaryOnly').checked=false;$('#megaOnly').checked=false;selectedTypes.clear();document.querySelectorAll('.type-chip').forEach(b=>b.classList.remove('active'));applyFilters()});more.addEventListener('click',()=>{page++;render()});grid.addEventListener('click',e=>{const c=e.target.closest('[data-id]');if(c)showPokemon(Number(c.dataset.id))});grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-id]')){e.preventDefault();showPokemon(Number(e.target.dataset.id))}});$('#modal').addEventListener('click',e=>{if(e.target.hasAttribute('data-close'))closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();search.focus()}});
init().catch(err=>{console.error(err);grid.innerHTML='<div class="loading"><b>Impossible de charger le Pokédex.</b><span>Vérifie ta connexion Internet puis actualise la page.</span></div>';setStatus('Erreur de connexion')});
