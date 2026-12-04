/* Correcciones de contenido que se aplican UNA vez al abrir el panel.
   Cada una solo cambia un campo si todavía tiene el texto viejo, así nunca pisa algo que Daniela ya editó.
   Después de aplicarlas, el panel muestra "Cambios sin guardar": hay que revisar y tocar "Guardar y publicar". */
(function(root){
const BIENVENIDA_VIEJA='¿Estás cansada de pensar, organizar y sostenerlo todo, y necesitás un espacio para simplemente crear?';
const sameGallery=(g,srcs)=>Array.isArray(g)&&g.length===srcs.length&&g.every((f,i)=>f&&f.src===srcs[i]);
const esp=(S,id)=>(S.espacios||[]).find(e=>e.id===id);
const swap=(o,k,from,to)=>{if(o&&o[k]===from){o[k]=to;return true}return false};

const MIGRACIONES=[
 {id:'2026-12-04-correcciones',
  titulo:'Correcciones del 4/12 (bienvenida, precios, testimonios, ubicación y galerías)',
  run(S){
   S.marca=S.marca||{titulo:'Terapia y Arte',firma:'Daniela Godoy'};
   S.hero=S.hero||{};
   if(!S.hero.boton2||S.hero.boton2==='Conocé los espacios')S.hero.boton2='Conocé mis servicios';
   delete S.hero.donde;
   S.config=S.config||{};
   swap(S.config,'lugar','Espacio Aura, José Mármol, Buenos Aires','Espacio Aura, frente a la estación de José Mármol, Buenos Aires · y online por Zoom');
   if(!S.config.mapa)S.config.mapa='https://www.google.com/maps/search/?api=1&query=Estaci%C3%B3n%20Jos%C3%A9%20M%C3%A1rmol%2C%20Almirante%20Brown%2C%20Buenos%20Aires';
   if(S.bienvenida&&S.bienvenida.pregunta===BIENVENIDA_VIEJA){
     S.bienvenida.pregunta='En un mundo que constantemente te pide hacer, producir y resolver, ¿qué pasaría si, por un momento, dejaras de exigirte y comenzaras a escucharte?';
     S.bienvenida.saludo='';
     S.bienvenida.texto='Te doy la bienvenida a este espacio de encuentro con vos misma, donde la arteterapia y la escritura terapéutica se convierten en herramientas para bajar el ritmo, expresar tu mundo interior y conectar con tus emociones, tu creatividad y tu esencia.\n\nUn lugar para explorar, descubrirte y regalarte momentos de pausa y autoconocimiento, sin juicios ni exigencias. Porque lo importante no es el resultado, sino el proceso y todo lo que podés descubrir en él.';
   }
   swap(S.espaciosIntro,'frase','Conocé todos mis espacios','Conocé mis servicios');
   swap(S.testimonios,'frase','Nuestras alumnas','TESTIMONIOS');
   swap(S.testimonios,'titulo','Lo que cuentan ellas','Las experiencias de mis consultantes');
   const t=esp(S,'taller'),s=esp(S,'sesiones'),e=esp(S,'encuentros');
   (t?.precios||[]).forEach(p=>swap(p,'monto','$60.000','$65.000'));
   (s?.precios||[]).forEach(p=>{if(p.monto==='$50.000'&&p.detalle==='por sesión (USD 50)'){p.monto='$40.000';p.detalle='por sesión'}});
   // galerías: cada servicio con sus propias fotos (solo si siguen siendo las de ejemplo)
   if(t&&sameGallery(t.galeria,['img/acuarelas.jpg','img/pintando.jpg','img/grupo.jpg','img/brillar.jpg']))
     t.galeria=[{src:'img/acuarelas.jpg',texto:'Acuarelas en Espacio Aura'},{src:'img/pintando.jpg',texto:'Pintar sin miedo'}];
   if(s&&sameGallery(s.galeria,['img/emociones.jpg','img/limites.jpg','img/manos.jpg','img/journal.jpg']))
     s.galeria=[{src:'img/emociones.jpg',texto:'El mapa de las emociones'},{src:'img/limites.jpg',texto:'Puentes y límites'},{src:'img/manos.jpg',texto:'Huellas compartidas'},{src:'img/journal.jpg',texto:'Journal terapéutico'},{src:'img/brillar.jpg',texto:'Me doy permiso'},{src:'img/collage.jpg',texto:'Bitácora de artista'}];
   if(e){
     swap(e,'foto','img/manos.jpg','img/grupo.jpg');
     if(sameGallery(e.galeria,['img/grupo.jpg','img/manos.jpg']))e.galeria=[{src:'img/grupo.jpg',texto:'Nuestro círculo creativo'}];
   }
 }},
];

function aplicarMigraciones(S){
  S._migraciones=Array.isArray(S._migraciones)?S._migraciones:[];
  const hechas=[];
  for(const m of MIGRACIONES){
    if(S._migraciones.includes(m.id))continue;
    m.run(S);S._migraciones.push(m.id);hechas.push(m.titulo);
  }
  return hechas;
}
root.aplicarMigraciones=aplicarMigraciones;
if(typeof module!=='undefined')module.exports={aplicarMigraciones};
})(typeof window!=='undefined'?window:globalThis);
