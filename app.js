const API='https://pokeapi.co/api/v2';
const TCG_API='https://api.tcgdex.net/v2/fr';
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
let pokemon=[], cardCache=new Map(), cardSetCache=new Map(), nameById=new Map(), typeById=new Map(), selectedTypes=new Set(), page=1, filtered=[], stageCache=new Map(), speciesCache=new Map(), evoCache=new Map(), colorCache=new Map(), legendaryCache=new Map(), filterToken=0, busyStage=false;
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
async function poolMap(items,limit,fn){let i=0;const workers=Array.from({length:Math.min(limit,items.length)},async()=>{while(i<items.length){const n=i++;await fn(items[n],n)}});await Promise.all(workers)}
async function filterByStage(target){busyStage=true;const base=filtered.slice();let done=0;const keep=new Set();await poolMap(base,12,async p=>{if(await getStage(p.id)===target)keep.add(p.id);done++;if(done%40===0)setStatus(`Analyse des évolutions… ${done}/${base.length}`)});busyStage=false;const out=base.filter(p=>keep.has(p.id));setStatus(`${out.length.toLocaleString('fr-FR')} résultat(s) · stade ${target}`);return out}
function artUrl(id){return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`}
function card(p){const ts=typeById.get(p.id)||[];return `<article class="poke-card" data-id="${p.id}" tabindex="0" role="button" aria-label="Voir ${p.name}"><div class="poke-number">#${String(p.id).padStart(4,'0')}</div><div class="poke-art"><img loading="lazy" src="${artUrl(p.id)}" alt="${p.name}" onerror="this.onerror=null;this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png'"></div><h3 class="poke-name">${displayName(p)}</h3><div class="poke-types">${ts.map(t=>`<span class="type-pill" style="background:${COLORS[t]}">${typeName(t)}</span>`).join('')}</div></article>`}
function render(){count.textContent=filtered.length.toLocaleString('fr-FR');const order=sort.value;let list=filtered.slice();if(order==='desc')list.reverse();else if(order==='az')list.sort((a,b)=>displayName(a).localeCompare(displayName(b),'fr'));else if(order==='za')list.sort((a,b)=>displayName(b).localeCompare(displayName(a),'fr'));else if(order==='color')list.sort((a,b)=>(COLOR_ORDER.indexOf(colorCache.get(a.id))-COLOR_ORDER.indexOf(colorCache.get(b.id)))||a.id-b.id);const shown=list.slice(0,page*PAGE_SIZE);grid.innerHTML=shown.map(card).join('');empty.hidden=filtered.length!==0;more.hidden=shown.length>=list.length;more.textContent=`Afficher les ${Math.min(PAGE_SIZE,list.length-shown.length)} suivants`;setStatus(`${shown.length.toLocaleString('fr-FR')} / ${list.length.toLocaleString('fr-FR')} affichés`)}
function openModal(){ $('#modal').hidden=false;document.body.style.overflow='hidden'}function closeModal(){$('#modal').hidden=true;document.body.style.overflow=''}
async function showPokemon(id){const p=pokemon.find(x=>x.id===id);if(!p)return;const ts=typeById.get(id)||[];const host=$('#modalContent');host.innerHTML=`<div class="detail-top"><div class="detail-portraits"><figure><img src="${artUrl(id)}" alt="${displayName(p)}"><figcaption>Normal</figcaption></figure><figure class="shiny-portrait"><img id="shinyArtwork" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png" alt="${displayName(p)} shiny"><figcaption>✨ Shiny</figcaption></figure></div><div><div class="detail-num">N° ${String(id).padStart(4,'0')} · Génération ${genOf(id)}</div><h2 class="detail-name">${displayName(p)}</h2><div class="detail-types">${ts.map(t=>`<span class="type-pill" style="background:${COLORS[t]}">${typeName(t)}</span>`).join('')}</div></div></div><section class="dex-entry"><div class="dex-entry-label">ENTRÉE DU POKÉDEX</div><p id="dexText">Lecture de l’entrée du Pokédex…</p></section><div class="detail-info"><div class="info-box"><span>Numéro national</span><b>#${id}</b></div><div class="info-box"><span>Stade évolutif</span><b id="detailStage">Chargement…</b></div></div><h3 class="evo-title">Lignée évolutive</h3><div id="evoChain" class="evo-chain"><span class="detail-num">Recherche de la lignée…</span></div><section class="pokemon-cards-section"><div class="cards-heading"><div><p class="cards-kicker">COLLECTION JCC POKÉMON</p><h3>Les cartes de ${displayName(p)}</h3></div><span class="cards-source">Cartes rares uniquement</span></div><p class="cards-intro">Une sélection des cartes rares de ce Pokémon : EX, GX, V, VMAX, VSTAR, Pokémon-ex, Full Art, Illustration Rare, SAR, Gold et autres raretés. Les cartes communes, peu communes et simples holographiques sont exclues.</p><div id="pokemonCards" class="pokemon-cards-grid"><div class="cards-loading">Recherche des cartes rares…</div></div></section>`;openModal();
 loadPokemonCards(id);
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
function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
function cardVariantLabels(card){
 const variants=card.variants||{};
 const labels=[];
 if(variants.normal)labels.push('Normale');
 if(variants.holo)labels.push('Holographique');
 if(variants.reverse)labels.push('Reverse');
 if(variants.wPromo)labels.push('Promo');
 if(variants.firstEdition)labels.push('1re édition');
 return labels.slice(0,4);
}
function isRarePokemonCard(card){
 const rarity=String(card.rarity||'').trim().toLocaleLowerCase('fr');
 const suffix=String(card.suffix||'').trim().toLocaleLowerCase('fr');
 const name=String(card.name||'').toLocaleLowerCase('fr');
 // On conserve les raretés de collection, y compris les anciennes dénominations
 // et les cartes promotionnelles. Les variantes holo/reverse seules ne suffisent pas.
 if(/^(common|uncommon|commune|peu commune|c|u|rare|rare holo|rare holo cosmos)$/i.test(rarity)){
  return /^(ex|gx|v|vmax|vstar|break|legend|prime|lv\.x|δ|delta)$/i.test(suffix);
 }
 if(/^(r|rr|rrr|sr|sar|ur|hr|ar|ir|sir|pr|csr|chr|ssr|ace spec|double rare|ultra rare|illustration rare|special illustration rare|hyper rare|secret rare|shiny rare|amazing rare|rare ultra|promo|promotional)$/i.test(rarity))return true;
 if(/(rare|ultra|double|illustration|hyper|amazing|shiny|secret|ace spec|promo|gold|rainbow|special|art rare)/i.test(rarity))return true;
 return /\b(ex|gx|vmax|vstar|full art|alternate art|alt art)\b/i.test(name)||/^(ex|gx|v|vmax|vstar|break|prime|lv\.x)$/i.test(suffix);
}
const CARD_PAGE_SIZE=48;
function normalizeCardImageBase(value){
 let base=String(value||'').trim();
 if(!base)return '';
 return base.replace(/\/(?:low|high)(?:\.(?:webp|png|jpg|jpeg))?$/i,'').replace(/\.(?:webp|png|jpg|jpeg)$/i,'').replace(/\/$/,'');
}
function cardImageCandidates(card,quality='low'){
 const bases=[normalizeCardImageBase(card?.image),...(card?._imageBases||[]).map(normalizeCardImageBase)].filter(Boolean);
 const uniqueBases=[...new Set(bases)];
 const qualities=quality==='high'?['high','low']:['low','high'];
 const urls=[];
 for(const base of uniqueBases){
  for(const q of qualities){
   // PNG est essayé avant WebP : certains scans anciens ne sont disponibles qu'en PNG.
   for(const ext of ['png','webp','jpg'])urls.push(`${base}/${q}.${ext}`);
  }
 }
 // Deuxième source de secours : uniquement des adresses officiellement référencées.
 const official=card?._officialImages;
 if(official)urls.push(...(quality==='high'?[official.large,official.small]:[official.small,official.large]).filter(Boolean));
 // Troisième source : la photo produit TCGplayer de cette carte précise (numéro lu dans
 // cartes-secours.js). Essayée seulement si toutes les autres ont échoué.
 const productId=window.TCGPLAYER_IDS?.[card?.id];
 if(productId){
  const product=`https://tcgplayer-cdn.tcgplayer.com/product/${productId}`;
  const sizes=[`${product}_in_1000x1000.jpg`,`${product}_200w.jpg`];
  urls.push(...(quality==='high'?sizes:sizes.reverse()));
 }
 return [...new Set(urls)];
}
function cardImageUrl(card,quality='low'){return cardImageCandidates(card,quality)[0]||''}
async function getCardSetInfo(setId,lang){
 const key=`${lang}:${setId}`;
 if(!cardSetCache.has(key))cardSetCache.set(key,fetchJson(`https://api.tcgdex.net/v2/${lang}/sets/${encodeURIComponent(setId)}`).catch(()=>null));
 return cardSetCache.get(key);
}
// Images de secours : on ne devine plus jamais l'adresse d'une image. Le serveur
// images.pokemontcg.io renvoie le DOS de la carte quand l'adresse n'existe pas.
// On lit donc l'adresse officielle dans la base publique Pokémon TCG Data.
const PTCG_DATA='https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master';
// Extensions qui ne portent pas le même nom dans les deux bases (identifiant TCGdex -> Pokémon TCG Data).
const PTCG_SET_ALIASES={base1:'base1',hgss1:'hgss1',hgss2:'hgss2',hgss3:'hgss3',hgss4:'hgss4',svp:'svp',cel25cc:'cel25c','30th-c':'me55c',exu:'ex10'};
// Extensions dont la numérotation diffère : la carte est alors identifiée par son nom.
const PTCG_MATCH_BY_NAME=new Set(['cel25cc','30th-c']);
const ptcgCache=new Map();
function getPtcgJson(path){
 if(!ptcgCache.has(path))ptcgCache.set(path,fetchJson(`${PTCG_DATA}/${path}`).catch(()=>{ptcgCache.delete(path);return null}));
 return ptcgCache.get(path);
}
function ptcgKey(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'')}
function ptcgNumber(value){return String(value??'').toUpperCase().replace(/(?<!\d)0+(?=\d)/g,'')}
async function findOfficialImage(card,setId){
 const sets=await getPtcgJson('sets/en.json');if(!sets)return null;
 let setIds=PTCG_SET_ALIASES[setId]?[PTCG_SET_ALIASES[setId]]:[];
 let englishName=card.name;
 if(card._detailLang!=='en'){
  try{englishName=(await fetchJson(`https://api.tcgdex.net/v2/en/cards/${encodeURIComponent(card.id)}`)).name||englishName}catch{}
 }
 if(!setIds.length){
  const info=card._detailLang==='en'?card.set:await getCardSetInfo(setId,'en');
  const wanted=ptcgKey(info?.name);if(!wanted)return null;
  // L'extension elle-même, puis ses sous-séries (Trainer Gallery, Shiny Vault...).
  setIds=sets.filter(s=>{const key=ptcgKey(s.name);return key===wanted||(key.startsWith(wanted)&&/gallery|vault|classic/.test(key.slice(wanted.length)))}).map(s=>s.id);
 }
 const number=ptcgNumber(card.localId),name=ptcgKey(englishName);
 const dexIds=(Array.isArray(card.dexId)?card.dexId:[]).map(Number);
 for(const id of setIds){
  const rows=await getPtcgJson(`cards/en/${encodeURIComponent(id)}.json`);if(!rows)continue;
  let found;
  if(PTCG_MATCH_BY_NAME.has(setId)){
   const same=rows.filter(r=>ptcgKey(r.name)===name);found=same.length===1?same[0]:null;
  }else{
   // Même numéro ET même Pokémon : évite d'afficher l'illustration d'une autre carte.
   found=rows.find(r=>ptcgNumber(r.number)===number&&(ptcgKey(r.name)===name||(r.nationalPokedexNumbers||[]).some(n=>dexIds.includes(n))));
  }
  if(found?.images)return found.images;
 }
 return null;
}
async function addCardImageFallbackBases(card){
 const setId=card?.set?.id||(card?.id?.includes('-')?card.id.slice(0,card.id.lastIndexOf('-')):'');
 const localId=card?.localId;
 if(!setId||!localId)return card;
 const languages=[card._detailLang,card._sourceLang,'en','fr'].filter((v,i,a)=>v&&a.indexOf(v)===i);
 const bases=[];
 // Certains enregistrements TCGdex n'ont pas de champ image, alors que le scan
 // existe bien sur le CDN. On reconstruit son chemin depuis la série et le set.
 for(const lang of languages){
  let serieId=card.set?.serie?.id||'';
  if(!serieId){
   const setInfo=await getCardSetInfo(setId,lang);
   serieId=setInfo?.serie?.id||'';
  }
  if(serieId)bases.push(`https://assets.tcgdex.net/${lang}/${serieId}/${setId}/${encodeURIComponent(String(localId))}`);
 }
 card._imageBases=[...new Set([...(card._imageBases||[]),...bases])];
 card._officialImages=await findOfficialImage(card,setId);
 return card;
}
function normalizeCardName(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function cardNameMatchesPokemon(card,p){
 const cardName=normalizeCardName(card.name);
 const names=[p?.name, nameById.get(Number(p?.id))].filter(Boolean).map(normalizeCardName).filter(Boolean);
 return names.some(name=>(` ${cardName} `).includes(` ${name} `));
}
async function mapWithConcurrency(items, limit, worker){
 const results=new Array(items.length);let next=0;
 async function run(){while(true){const index=next++;if(index>=items.length)return;try{results[index]=await worker(items[index],index)}catch(error){console.warn('Détail de carte indisponible :',items[index]?.id,error);results[index]=null}}}
 await Promise.all(Array.from({length:Math.min(limit,items.length)},()=>run()));
 return results.filter(Boolean);
}
async function loadPokemonCards(id){
 const host=$('#pokemonCards');if(!host)return;
 if(cardCache.has(id)){renderPokemonCards(host,cardCache.get(id));return;}
 host.innerHTML='<div class="cards-loading"><span class="spinner"></span>Recherche des cartes rares et de leurs réimpressions…</div>';
 const base='https://api.tcgdex.net/v2';
 const p=pokemon.find(item=>item.id===Number(id));
 const toArray=payload=>Array.isArray(payload)?payload:(Array.isArray(payload?.cards)?payload.cards:[]);
 const uniqueById=items=>[...new Map(items.filter(x=>x?.id).map(x=>[x.id,x])).values()];
 let briefs=[],errors=[];
 // 1) Index national : cartes associées officiellement au numéro Pokédex.
 for(const lang of ['en','fr']){
  try{
   const rows=toArray(await fetchJson(`${base}/${lang}/dex-ids/${id}`));
   briefs.push(...rows.map(row=>({...row,_sourceLang:lang,_fromDexIndex:true})));
  }catch(error){errors.push(error);console.warn(`Index TCGdex ${lang} indisponible pour #${id}`,error);}
 }
 // 2) Recherche par nom dans les catalogues complets : elle récupère aussi
 // les réimpressions anniversaire et les anciennes cartes parfois absentes
 // de l'index dexId. On garde ensuite uniquement les cartes Pokémon du bon nom.
 const names=[p?.name,nameById.get(Number(id))].filter((v,i,a)=>v&&a.indexOf(v)===i);
 for(const lang of ['en','fr'])for(const name of names){
  try{
   const rows=toArray(await fetchJson(`${base}/${lang}/cards?name=${encodeURIComponent(name)}`));
   briefs.push(...rows.map(row=>({...row,_sourceLang:lang,_fromNameSearch:true})));
  }catch(error){errors.push(error);console.warn(`Recherche TCGdex ${lang} pour ${name} impossible`,error);}
 }
 briefs=uniqueById(briefs);
 if(!briefs.length){
  if(errors.length){host.innerHTML='<div class="cards-empty">La base de cartes est momentanément inaccessible. Réessaie dans quelques instants.</div>';return;}
  cardCache.set(id,[]);renderPokemonCards(host,[]);return;
 }
 host.innerHTML=`<div class="cards-loading"><span class="spinner"></span>Vérification de ${briefs.length.toLocaleString('fr-FR')} références…</div>`;
 // Chaque résumé est enrichi par sa fiche détaillée. L'image du résumé est
 // conservée si la fiche détaillée ne renvoie pas le champ image.
 const details=await mapWithConcurrency(briefs,8,async brief=>{
  let detail=null,detailLang='';
  for(const lang of [brief._sourceLang||'en',brief._sourceLang==='en'?'fr':'en']){
   try{detail=await fetchJson(`${base}/${lang}/cards/${encodeURIComponent(brief.id)}`);if(detail){detailLang=lang;break;}}
   catch(error){/* on essaie l'autre langue */}
  }
  if(!detail)return null;
  return {...brief,...detail,image:detail.image||brief.image||'',_detailLang:detailLang,_sourceLang:brief._sourceLang||'en',_fromDexIndex:brief._fromDexIndex===true,_fromNameSearch:brief._fromNameSearch===true};
 });
 const cards=uniqueById(details).filter(card=>{
  if(!card)return false;
  const category=String(card.category||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(category!=='pokemon')return false;
  const dexIds=Array.isArray(card.dexId)?card.dexId.map(Number):[];
  if(dexIds.length)return dexIds.includes(Number(id));
  // Les résultats issus de l'index dex-ids sont déjà associés au Pokémon.
  // Pour les réimpressions sans dexId, on vérifie le nom de la carte.
  if(card._fromDexIndex)return true;
  return cardNameMatchesPokemon(card,p);
 }).filter(isRarePokemonCard).sort((a,b)=>{
  const da=a.set?.releaseDate||'',db=b.set?.releaseDate||'';
  return db.localeCompare(da)||String(a.set?.name||'').localeCompare(String(b.set?.name||''),'fr')||String(a.localId||'').localeCompare(String(b.localId||''),undefined,{numeric:true});
 });
 // Complète les URLs d'illustration manquantes à partir des informations de set.
 // Le chargement est limité pour ne pas ralentir l'ouverture de la fiche.
 await mapWithConcurrency(cards,6,async card=>{await addCardImageFallbackBases(card);return card;});
 if(cards.length){cardCache.set(id,cards);renderPokemonCards(host,cards);return;}
 if(errors.length&&!details.length){host.innerHTML='<div class="cards-empty">La base de cartes est momentanément inaccessible. Réessaie dans quelques instants.</div>';return;}
 cardCache.set(id,[]);renderPokemonCards(host,[]);
}
function bindCardImageFallbacks(host){
 if(host.dataset.imageFallbackBound)return;
 host.dataset.imageFallbackBound='1';
 host.addEventListener('error',event=>{
  const img=event.target;
  if(!(img instanceof HTMLImageElement)||!img.matches('.tcg-card-art'))return;
  let candidates=[];try{candidates=JSON.parse(img.dataset.fallbacks||'[]')}catch{}
  const next=Number(img.dataset.fallbackIndex||0)+1;
  if(next<candidates.length){img.dataset.fallbackIndex=String(next);img.src=candidates[next];return;}
  const link=img.closest('a');
  if(link){link.removeAttribute('href');link.classList.add('tcg-card-image-missing');}
  const placeholder=document.createElement('span');placeholder.className='tcg-image-missing';placeholder.textContent='Scan introuvable sur les sources disponibles';
  img.replaceWith(placeholder);
 },true);
 // Le clic pour agrandir ouvre la version HD de l'image qui s'est réellement chargée.
 host.addEventListener('load',event=>{
  const img=event.target;
  if(!(img instanceof HTMLImageElement)||!img.matches('.tcg-card-art'))return;
  const link=img.closest('a');if(!link)return;
  let large=img.src.replace(/\/low\.(png|webp|jpg)$/,'/high.$1');
  if(/images\.pokemontcg\.io/.test(large))large=large.replace(/(?<!_hires)\.png$/,'_hires.png');
  else if(/images\.scrydex\.com/.test(large))large=large.replace(/\/small$/,'/large');
  large=large.replace(/_200w\.jpg$/,'_in_1000x1000.jpg');
  link.href=large;
 },true);
}
function renderPokemonCards(host,cards,visibleCount=CARD_PAGE_SIZE){
 if(!host)return;
 if(!cards.length){host.innerHTML='<div class="cards-empty">Aucune carte rare référencée pour ce Pokémon dans la base de cartes.</div>';return;}
 const shown=cards.slice(0,visibleCount);
 const html=shown.map(card=>{
  const lowCandidates=cardImageCandidates(card,'low');
  const highCandidates=cardImageCandidates(card,'high');
  const setName=card.set?.name||'Extension non précisée';
  const number=card.localId?`${card.localId}${card.set?.cardCount?.official?` / ${card.set.cardCount.official}`:''}`:'';
  const variants=cardVariantLabels(card);
  const rarity=card.rarity||'Rareté non précisée';
  const imageMarkup=lowCandidates.length
   ?`<img class="tcg-card-art" loading="lazy" decoding="async" src="${escapeHtml(lowCandidates[0])}" data-fallbacks="${escapeHtml(JSON.stringify(lowCandidates.slice(1)))}" data-fallback-index="0" alt="${escapeHtml(card.name||'Carte Pokémon')}">`
   :'<span class="tcg-image-missing">Scan introuvable sur les sources disponibles</span>';
  const href=highCandidates[0]||lowCandidates[0]||'';
  return `<article class="tcg-card"><a class="tcg-card-image" ${href?`href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"`:''} aria-label="Agrandir ${escapeHtml(card.name||'la carte')}">${imageMarkup}</a><div class="tcg-card-meta"><b class="tcg-card-name">${escapeHtml(card.name||'Carte Pokémon')}</b><span class="tcg-set">${escapeHtml(setName)}</span><div class="tcg-card-tags"><span>${escapeHtml(number||card.id||'')}</span><span>${escapeHtml(rarity)}</span></div>${variants.length?`<div class="tcg-variants">${variants.map(v=>`<small>${escapeHtml(v)}</small>`).join('')}</div>`:''}</div></article>`;
 }).join('');
 const remaining=cards.length-shown.length;
 host.innerHTML=`<div class="cards-count">${cards.length.toLocaleString('fr-FR')} carte${cards.length>1?'s':''} rare${cards.length>1?'s':''} · ${shown.length.toLocaleString('fr-FR')} affichée${shown.length>1?'s':''}</div><div class="tcg-card-grid">${html}</div>${remaining>0?`<button class="cards-more" type="button" data-cards-more="${Math.min(CARD_PAGE_SIZE,remaining)}">Afficher ${Math.min(CARD_PAGE_SIZE,remaining)} cartes supplémentaires (${remaining} restantes)</button>`:''}`;
 bindCardImageFallbacks(host);
}
async function getEvolutionChain(url){if(!evoCache.has(url))evoCache.set(url,fetchJson(url).catch(()=>null));return evoCache.get(url)}
let debounce;search.addEventListener('input',()=>{clearTimeout(debounce);debounce=setTimeout(applyFilters,180)});[generation,sort,stage,$('#color'),$('#singleOnly'),$('#dualOnly'),$('#matchAll'),$('#legendaryOnly'),$('#megaOnly')].forEach(el=>el.addEventListener('change',()=>{if(el.id==='singleOnly'&&el.checked)$('#dualOnly').checked=false;if(el.id==='dualOnly'&&el.checked)$('#singleOnly').checked=false;applyFilters()}));$('#reset').addEventListener('click',()=>{search.value='';generation.value='all';sort.value='asc';stage.value='all';$('#color').value='all';$('#singleOnly').checked=false;$('#dualOnly').checked=false;$('#matchAll').checked=false;$('#legendaryOnly').checked=false;$('#megaOnly').checked=false;selectedTypes.clear();document.querySelectorAll('.type-chip').forEach(b=>b.classList.remove('active'));applyFilters()});more.addEventListener('click',()=>{page++;render()});grid.addEventListener('click',e=>{const c=e.target.closest('[data-id]');if(c)showPokemon(Number(c.dataset.id))});grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-id]')){e.preventDefault();showPokemon(Number(e.target.dataset.id))}});$('#modal').addEventListener('click',e=>{if(e.target.hasAttribute('data-close'))closeModal()});$('#modal').addEventListener('click',e=>{const moreCards=e.target.closest('[data-cards-more]');if(!moreCards)return;const id=Number($('#modalContent').querySelector('.detail-num')?.textContent.match(/\d+/)?.[0]);const host=$('#pokemonCards');if(!id||!host||!cardCache.has(id))return;const current=host.querySelectorAll('.tcg-card').length;renderPokemonCards(host,cardCache.get(id),current+Number(moreCards.dataset.cardsMore))});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();search.focus()}});
init().catch(err=>{console.error(err);grid.innerHTML='<div class="loading"><b>Impossible de charger le Pokédex.</b><span>Vérifie ta connexion Internet puis actualise la page.</span></div>';setStatus('Erreur de connexion')});
