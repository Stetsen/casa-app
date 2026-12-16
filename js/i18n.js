// Rembit · i18n
// Idiomas da app: português (base), espanhol e inglês.
// As chaves são o texto em português; ES e EN traduzem. O que faltar fica em português.
// Carregado antes de todos os outros scripts.

const LANGS=['pt','es','en'];
const LANG_NAMES={pt:'Português',es:'Español',en:'English'};
const LANG=(()=>{
  try{const s=localStorage.getItem('rembit-lang');if(LANGS.includes(s))return s}catch(e){}
  const n=(navigator.language||'pt').slice(0,2).toLowerCase();
  return LANGS.includes(n)?n:'en';
})();
function setLang(l){try{localStorage.setItem('rembit-lang',l)}catch(e){}}

const DATES={
  pt:{DN:['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'],DNL:['segunda','terça','quarta','quinta','sexta','sábado','domingo'],MES:['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez']},
  es:{DN:['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],DNL:['lunes','martes','miércoles','jueves','viernes','sábado','domingo'],MES:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']},
  en:{DN:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],DNL:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],MES:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']}
}[LANG];

const TR={
es:{
// compras
'Hoje há…':'Hoy hay…','Nada marcado para hoje.':'Nada previsto para hoy.','Para ti':'Para ti','Para {name}':'Para {name}','{n} para ti':'{n} para ti','{n} para {name}':'{n} para {name}','{n} de qualquer um':'{n} de cualquiera','Tudo em dia.':'Todo al día.','Ver todas as tarefas ({n})':'Ver todas las tareas ({n})','Faz falta':'Hace falta','Nada urgente.':'Nada urgente.','e mais {n} na compra da semana':'y {n} más en la compra de la semana','{n} na compra da semana':'{n} en la compra de la semana','+ Adicionar':'+ Añadir',
'(opcional)':'(opcional)','{name} recebe um aviso.':'{name} recibirá un aviso.',
'Compras':'Compra','Compra da semana':'Compra de la semana','Na próxima saída':'Próxima salida','na próxima saída':'la próxima salida','na compra da semana':'en la compra de la semana',
'Leite':'Leche','Pão':'Pan','Ovos':'Huevos','Papel higiénico':'Papel higiénico','Detergente':'Detergente','Fruta':'Fruta',
'Comprado':'Comprado','Comprado por ti':'Comprado por ti','Comprado por {name}':'Comprado por {name}','Não falta nada.':'No falta nada.',
'Ver comprados hoje ({n})':'Ver comprados hoy ({n})','Esconder comprados hoje ({n})':'Ocultar comprados hoy ({n})','Saem da lista à meia-noite.':'Salen de la lista a medianoche.',
'{n} por comprar':'{n} por comprar','Tudo comprado':'Todo comprado','Comprado: {t}':'Comprado: {t}','Costumas comprar':'Sueles comprar','Para quando':'Para cuándo',
'O que falta? Ex.: leite':'¿Qué falta? Ej.: leche','O que falta?':'¿Qué falta?','Escreve ou escolhe o que falta':'Escribe o elige qué falta',
'{t} já está na lista, na próxima saída.':'{t} ya está en la lista, para la próxima salida.','{t} já está na lista, na compra da semana.':'{t} ya está en la lista, en la compra de la semana.',
'Editar':'Editar','Apagar':'Borrar',
// agenda
'Ver mais':'Ver más','Dias anteriores':'Días anteriores','Sem eventos esta semana':'Sin eventos esta semana','Sem eventos nesta semana':'Sin eventos esta semana','Sem eventos de {a} a {b}':'Sin eventos del {a} al {b}','Nada mais marcado':'Nada más previsto','Voltar ao início':'Volver arriba',
'Agenda':'Agenda','Ver dias anteriores ({n})':'Ver días anteriores ({n})','Ver dias anteriores':'Ver días anteriores','Ver mais 7 dias':'Ver 7 días más','Esconder dias anteriores':'Ocultar días anteriores',
'Que dias':'Qué días','Outra data':'Otra fecha','{n} dias escolhidos':'{n} días elegidos','A que horas':'A qué hora','Hora certa':'Hora fija','Hora':'Hora',
'Como da última vez: {s}':'Como la última vez: {s}','Apagar só {d}':'Borrar solo el {d}','Jantar fora':'Cenar fuera',
// ecrãs de entrada
'Tens um convite à tua espera. Entra ou cria conta para te juntares.':'Tienes una invitación esperándote. Entra o crea una cuenta para unirte.',
'Entra com o teu email. É a primeira vez? Escolhe uma palavra-passe e toca em Criar conta.':'Entra con tu email. ¿Es la primera vez? Elige una contraseña y toca Crear cuenta.',
'Palavra-passe (mínimo 6 caracteres)':'Contraseña (mínimo 6 caracteres)',
'Entrar':'Entrar','Criar conta':'Crear cuenta','Esqueci-me da palavra-passe':'He olvidado mi contraseña',
'Ao criar conta, aceitas a':'Al crear una cuenta, aceptas la','nota de privacidade':'nota de privacidad',
'Olá!':'¡Hola!','Vamos criar a vossa casa. Depois podes convidar o teu par.':'Vamos a crear vuestra casa. Después podrás invitar a tu pareja.',
'Como te chamas?':'¿Cómo te llamas?','Nome da casa':'Nombre de la casa','(opcional)':'(opcional)','Ex.: A nossa casa':'Ej.: Nuestra casa','Criar casa':'Crear casa',
'Um momento':'Un momento','A abrir o convite…':'Abriendo la invitación…','Juntar-me à casa':'Unirme a la casa','Terminar sessão':'Cerrar sesión',
'O teu nome aparece ao teu par nas tarefas e na Agenda.':'Tu pareja verá tu nombre en las tareas y en la Agenda.','Guardar':'Guardar',
'O que costumas adicionar?':'¿Qué sueles apuntar?',
'Escolhe o que se repete aí em casa. Ficam como tarefas rápidas, a um toque. Podes mudar quando quiseres nas definições.':'Elige lo que se repite en casa. Quedarán como tareas rápidas, a un toque. Puedes cambiarlas cuando quieras en los ajustes.',
'Outra tarefa':'Otra tarea','Adicionar':'Añadir','Continuar':'Continuar',
'Convida o teu par':'Invita a tu pareja',
'O Rembit funciona a dois: o que um adiciona, o outro vê logo. Envia-lhe o convite pelo WhatsApp ou como preferires.':'Rembit funciona en pareja: lo que uno apunta, el otro lo ve al momento. Envíale la invitación por WhatsApp o como prefieras.',
'Mensagem do convite':'Mensaje de la invitación','Partilhar convite':'Compartir invitación','Fazer isto mais tarde':'Hacerlo más tarde',
'Ativar avisos':'Activar avisos',
'Avisamos-te de manhã, ao almoço, ao fim do trabalho e à noite, só quando há algo para ti. Assim ninguém tem de lembrar o outro.':'Te avisamos por la mañana, a la hora de comer, al salir del trabajo y por la noche, solo cuando hay algo para ti. Así nadie tiene que recordárselo al otro.',
'Agora não':'Ahora no','Põe o Rembit no ecrã inicial':'Pon Rembit en la pantalla de inicio',
'Fica como uma app normal, a um toque, e os avisos funcionam melhor.':'Queda como una app normal, a un toque, y los avisos funcionan mejor.',
'Instalar':'Instalar','A carregar…':'Cargando…',
// cabeçalho, separadores
'Definições':'Ajustes','Tarefas':'Tareas','Semana':'Semana','Semana anterior':'Semana anterior','Semana seguinte':'Semana siguiente','Hoje':'Hoy','Ok':'Vale',
'À espera do teu par':'Esperando a tu pareja','Convidar':'Invitar','Vistas':'Vistas',
// adicionar
'O que é preciso fazer?':'¿Qué hay que hacer?','O que é preciso fazer':'Qué hay que hacer','Nova tarefa':'Nueva tarea',
'Ou escolhe uma tarefa rápida':'O elige una tarea rápida','Quando':'Cuándo','A que altura':'En qué momento','Adicionar tarefa':'Añadir tarea','Fechar':'Cerrar',
'Novo evento, ex.: ginásio':'Nuevo evento, ej.: gimnasio','O quê':'Qué','Novo evento':'Nuevo evento','Ou escolhe um evento rápido':'O elige un evento rápido',
'Quem':'Quién','Que dias':'Qué días','Adicionar evento':'Añadir evento','Cancelar':'Cancelar',
// definições
'O teu nome':'Tu nombre','Lembrar de novo':'Recordar de nuevo',
'Se ainda houver coisas por fazer, voltamos a avisar-te entre as 9h e as 22h30, de quanto em quanto tempo escolheres. Só muda para ti.':'Si aún hay cosas por hacer, te volvemos a avisar entre las 9:00 y las 22:30, cada cuánto tiempo elijas. Solo cambia para ti.',
'Quando o teu par mexe na lista':'Cuando tu pareja toca la lista',
'Avisamos-te quando adiciona uma tarefa para ti ou faz uma que te diz respeito. Nunca entre as 22h30 e as 8h.':'Te avisamos cuando apunta una tarea para ti o hace una que te afecta. Nunca entre las 22:30 y las 8:00.',
'Tarefas rápidas':'Tareas rápidas','Aparecem quando adicionas uma tarefa. São as mesmas para os dois.':'Aparecen al añadir una tarea. Son las mismas para los dos.',
'Nova tarefa rápida':'Nueva tarea rápida','Eventos rápidos':'Eventos rápidos','Aparecem quando adicionas algo à Agenda.':'Aparecen al añadir algo a la Agenda.',
'Novo evento rápido':'Nuevo evento rápido','Convidar o teu par':'Invitar a tu pareja','A preparar o convite…':'Preparando la invitación…',
'Mensagem':'Mensaje','Copiar mensagem':'Copiar mensaje','Voltar':'Volver','Desfazer':'Deshacer',
'Idioma':'Idioma','A app muda de idioma neste telemóvel. Os avisos chegam-te no idioma que escolheres.':'La app cambia de idioma en este móvil. Los avisos te llegan en el idioma que elijas.',
// util
'Os dois':'Los dos','Sem nome':'Sin nombre','Qualquer um':'Cualquiera',
'Amanhã':'Mañana','Outro dia':'Otro día','Quando der':'Cuando se pueda',
'Qualquer altura':'Cualquier momento','Manhã':'Por la mañana','Almoço':'A mediodía','Fim do trabalho':'Al salir del trabajo','Noite':'Por la noche',
'De manhã':'Por la mañana','Ao almoço':'A mediodía','À noite':'Por la noche',
'Dia todo':'Todo el día','Tarde':'Por la tarde','Dia da semana':'Día de la semana','Escolher outro dia':'Elegir otro día',
'agora mesmo':'ahora mismo','há {n} min':'hace {n} min','há {n}h':'hace {n} h','ontem':'ayer','há {n} dias':'hace {n} días',
'Não deu para guardar. Verifica a ligação e tenta outra vez.':'No se ha podido guardar. Revisa la conexión y vuelve a intentarlo.',
// tarefas
'Feita {ago}':'Hecha {ago}','Feita por ti {ago}':'Hecha por ti {ago}','Feita por {name} {ago}':'Hecha por {name} {ago}',
'Atrasada desde ontem':'Atrasada desde ayer','Atrasada há {n} dias':'Atrasada hace {n} días','Até {d}':'Hasta {d}',
'Desmarcar':'Desmarcar','Marcar como feita':'Marcar como hecha','Mais à frente':'Más adelante',
'{a} de {b} feitas':'{a} de {b} hechas','Tudo em dia. Nada para lembrar.':'Todo al día. Nada que recordar.',
'Esconder próximos dias':'Ocultar próximos días','Ver próximos dias ({n})':'Ver próximos días ({n})',
'Ver feitas nos últimos 7 dias ({n})':'Ver hechas en los últimos 7 días ({n})','Esconder feitas nos últimos 7 dias ({n})':'Ocultar hechas en los últimos 7 días ({n})',
'{n} para hoje':'{n} para hoy',' · {n} atrasada':' · {n} atrasada',' · {n} atrasadas':' · {n} atrasadas','Tudo em dia':'Todo al día',
'Menos uma: {t}':'Una menos: {t}','Escreve ou escolhe o que é preciso fazer':'Escribe o elige qué hay que hacer',
'Ainda a ligar… tenta daqui a uns segundos.':'Aún conectando… inténtalo en unos segundos.','Escolhe o dia':'Elige el día',
'Adicionada: {t}':'Añadida: {t}','Adicionada para amanhã: {t}':'Añadida para mañana: {t}','Adicionada para {d}: {t}':'Añadida para el {d}: {t}',
// semana
'{a} a {b}':'{a} al {b}','Esta semana':'Esta semana','Próxima semana':'Próxima semana','Semana passada':'Semana pasada','Nada marcado':'Nada previsto',
'Escreve ou escolhe o que é':'Escribe o elige qué es','Escolhe pelo menos um dia':'Elige al menos un día','Adicionado: {t}':'Añadido: {t}',
'Repetir todas as semanas':'Repetir todas las semanas',
// painel
'Agora: {d}':'Ahora: {d}','Está marcada para {d}. Escolhe outra opção para mudar.':'Está prevista para el {d}. Elige otra opción para cambiarla.',
'Quem faz':'Quién la hace','Repete':'Se repite','Todas as semanas':'Todas las semanas','Só uma vez':'Solo una vez','Em que dias':'Qué días','Que dia':'Qué día',
'Semana de {d}':'Semana del {d}','Tarefa':'Tarea','Evento':'Evento','Editar tarefa':'Editar tarea','Editar evento':'Editar evento','O quê?':'¿Qué?',
'Ex.: pôr roupa a lavar':'Ej.: poner la lavadora','Ex.: ginásio, escritório':'Ej.: gimnasio, oficina','Apagar tarefa':'Borrar tarea',
'Saltar só {d}':'Saltar solo el {d}','Apagar de todas as semanas':'Borrar de todas las semanas','Apagar evento':'Borrar evento',
'Não deu para apagar. Verifica a ligação e tenta outra vez.':'No se ha podido borrar. Revisa la conexión y vuelve a intentarlo.',
'Apagada: {t}':'Borrada: {t}','Apagado: {t}':'Borrado: {t}','Não acontece neste dia':'Ese día no ocurre','Escreve o que é':'Escribe qué es',
// definições (js)
'Nomes guardados':'Nombres guardados','Não':'No','Vamos lembrar-te de novo ao longo do dia':'Te lo recordaremos de nuevo a lo largo del día',
'Só os avisos habituais':'Solo los avisos de siempre','Avisar-me':'Avisarme','Não avisar':'No avisar',
'Vamos avisar-te do que o teu par fizer':'Te avisaremos de lo que haga tu pareja','Já não te avisamos do que o teu par fizer':'Ya no te avisaremos de lo que haga tu pareja',
'Remover {q}':'Quitar {q}','Tens de ficar com pelo menos uma':'Tienes que dejar al menos una','Essa já existe':'Esa ya existe','Já tens 20, o máximo':'Ya tienes 20, el máximo',
'O teu par':'Tu pareja','{name} está na casa contigo.':'{name} está en la casa contigo.','Ainda não há mais ninguém na casa.':'Todavía no hay nadie más en la casa.',
'Não deu para criar o convite. Tenta outra vez daqui a pouco.':'No se ha podido crear la invitación. Vuelve a intentarlo en un rato.',
'Criei o nosso Rembit. Assim nenhum de nós tem de lembrar o outro da roupa, do lixo e afins. Entra aqui: {link}':'He creado nuestro Rembit. Así ninguno de los dos tiene que recordarle al otro la ropa, la basura y demás. Entra aquí: {link}',
'O link funciona até {d} e só uma vez. Podes mudar a mensagem antes de enviar.':'El enlace funciona hasta el {d} y solo una vez. Puedes cambiar el mensaje antes de enviarlo.',
'Mensagem copiada':'Mensaje copiado','Seleciona e copia a mensagem':'Selecciona y copia el mensaje',
// firebase
'O email ou a palavra-passe não estão certos. Tenta outra vez ou toca em Esqueci-me da palavra-passe.':'El email o la contraseña no son correctos. Vuelve a intentarlo o toca He olvidado mi contraseña.',
'Ainda não há conta com este email. Toca em "Criar conta".':'Aún no hay cuenta con este email. Toca "Crear cuenta".',
'Já existe conta com este email. Toca em "Entrar".':'Ya existe una cuenta con este email. Toca "Entrar".',
'A palavra-passe precisa de pelo menos 6 caracteres.':'La contraseña necesita al menos 6 caracteres.','Esse email não parece válido.':'Ese email no parece válido.',
'Parece que estás sem internet. Tenta outra vez quando tiveres ligação.':'Parece que no tienes internet. Vuelve a intentarlo cuando tengas conexión.',
'Não deu para entrar. Tenta outra vez daqui a pouco.':'No se ha podido entrar. Vuelve a intentarlo en un rato.',
'Escreve o teu email acima e toca outra vez aqui.':'Escribe tu email arriba y vuelve a tocar aquí.',
'Se existir uma conta com este email, enviámos um link para criares uma nova palavra-passe. Vê também o spam.':'Si existe una cuenta con este email, te hemos enviado un enlace para crear una contraseña nueva. Mira también en spam.',
'Não deu para criar a casa. Verifica a ligação e tenta outra vez.':'No se ha podido crear la casa. Revisa la conexión y vuelve a intentarlo.',
'Este convite já não funciona':'Esta invitación ya no funciona','Já foi usado ou passou o prazo. Pede um convite novo a quem to enviou.':'Ya se ha usado o ha caducado. Pide una nueva a quien te la envió.',
'{name} convidou-te para partilharem a casa:':'{name} te ha invitado a compartir la casa:','{name} convidou-te para o Rembit.':'{name} te ha invitado a Rembit.',
'Não deu para te juntar à casa. O convite pode ter expirado: pede um novo.':'No se ha podido unirte a la casa. La invitación puede haber caducado: pide una nueva.',
'Já fazes parte de uma casa, por isso não usámos este convite.':'Ya formas parte de una casa, así que no hemos usado esta invitación.',
'Não deu para carregar a lista. Fecha a app e abre outra vez.':'No se ha podido cargar la lista. Cierra la app y vuelve a abrirla.',
'Os avisos estão bloqueados neste telemóvel. Para os ligar: Chrome › ⋮ › Definições › Definições de sites › Notificações.':'Los avisos están bloqueados en este móvil. Para activarlos: Chrome › ⋮ › Configuración › Configuración de sitios › Notificaciones.',
'Avisos ativados neste telemóvel':'Avisos activados en este móvil','Não deu para ativar os avisos. Tenta outra vez.':'No se han podido activar los avisos. Vuelve a intentarlo.',
// primeiros passos
'Passo {a} de {b}':'Paso {a} de {b}','As tuas':'Las tuyas','Escolhe pelo menos uma tarefa':'Elige al menos una tarea',
'Não deu para criar o convite. Podes fazê-lo mais tarde nas definições.':'No se ha podido crear la invitación. Puedes hacerlo más tarde en los ajustes.',
'Mensagem copiada. Cola-a no WhatsApp.':'Mensaje copiado. Pégalo en WhatsApp.',
'<li>No Safari, toca em <b>Partilhar</b> (o quadrado com uma seta para cima).</li><li>Escolhe <b>Adicionar ao ecrã principal</b>.</li><li>Toca em <b>Adicionar</b>.</li>':'<li>En Safari, toca <b>Compartir</b> (el cuadrado con una flecha hacia arriba).</li><li>Elige <b>Añadir a pantalla de inicio</b>.</li><li>Toca <b>Añadir</b>.</li>',
'<li>No Chrome, toca em <b>⋮</b> no canto superior direito.</li><li>Escolhe <b>Instalar app</b> ou <b>Adicionar ao ecrã principal</b>.</li>':'<li>En Chrome, toca <b>⋮</b> arriba a la derecha.</li><li>Elige <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</li>',
'Adiciona a primeira tarefa: escreve-a ou toca numa tarefa rápida.':'Añade la primera tarea: escríbela o toca una tarea rápida.',
'Isto é o que há para fazer cá em casa. Quando fizeres alguma coisa, toca no quadrado.':'Esto es lo que hay que hacer en casa. Cuando hagas algo, toca el cuadrado.',
'Quando a fizeres, toca no quadrado. O teu par vê logo.':'Cuando la hagas, toca el cuadrado. Tu pareja lo verá al momento.',
'Aqui ficam as coisas com dia certo: ginásio, escritório, jantares. Toca no + para adicionar.':'Aquí van las cosas con día fijo: gimnasio, oficina, cenas. Toca + para añadir.',
// tarefas e eventos sugeridos
'Roupa':'Ropa','Cozinha':'Cocina','Lixo':'Basura','Animais':'Animales','Compras':'Compra','Casa':'Casa',
'Pôr a roupa a lavar':'Poner la lavadora','Estender a roupa':'Tender la ropa','Apanhar a roupa':'Recoger la ropa','Lavar os lençóis':'Lavar las sábanas','Lavar as toalhas':'Lavar las toallas',
'Pôr a loiça a lavar':'Poner el lavavajillas','Arrumar a loiça':'Recoger los platos','Limpar a cozinha':'Limpiar la cocina',
'Levar o lixo':'Bajar la basura','Levar a reciclagem':'Bajar el reciclaje',
'Dar comida aos animais':'Dar de comer a los animales','Passear o cão':'Pasear al perro','Comprar comida para os animais':'Comprar comida para los animales',
'Fazer compras':'Hacer la compra','Encher o frigorífico':'Llenar la nevera','Regar as plantas':'Regar las plantas','Aspirar':'Pasar la aspiradora',
'Ginásio':'Gimnasio','Escritório':'Oficina'
},
en:{
'Hoje há…':'Today…','Nada marcado para hoje.':'Nothing planned for today.','Para ti':'For you','Para {name}':'For {name}','{n} para ti':'{n} for you','{n} para {name}':'{n} for {name}','{n} de qualquer um':'{n} for anyone','Tudo em dia.':'All caught up.','Ver todas as tarefas ({n})':'See all tasks ({n})','Faz falta':'Running low','Nada urgente.':'Nothing urgent.','e mais {n} na compra da semana':'and {n} more in the weekly shop','{n} na compra da semana':'{n} in the weekly shop','+ Adicionar':'+ Add',
'(opcional)':'(optional)','{name} recebe um aviso.':'{name} will get a notification.',
'Compras':'Shopping','Compra da semana':'Weekly shop','Na próxima saída':'Next time out','na próxima saída':'next time out','na compra da semana':'in the weekly shop',
'Leite':'Milk','Pão':'Bread','Ovos':'Eggs','Papel higiénico':'Toilet paper','Detergente':'Washing-up liquid','Fruta':'Fruit',
'Comprado':'Bought','Comprado por ti':'Bought by you','Comprado por {name}':'Bought by {name}','Não falta nada.':'Nothing missing.',
'Ver comprados hoje ({n})':'Show bought today ({n})','Esconder comprados hoje ({n})':'Hide bought today ({n})','Saem da lista à meia-noite.':'They leave the list at midnight.',
'{n} por comprar':'{n} to buy','Tudo comprado':'All bought','Comprado: {t}':'Bought: {t}','Costumas comprar':'You usually buy','Para quando':'When',
'O que falta? Ex.: leite':'What’s missing? E.g. milk','O que falta?':'What’s missing?','Escreve ou escolhe o que falta':'Type or pick what’s missing',
'{t} já está na lista, na próxima saída.':'{t} is already on the list, for next time out.','{t} já está na lista, na compra da semana.':'{t} is already on the list, in the weekly shop.',
'Editar':'Edit','Apagar':'Delete',
'Ver mais':'Show more','Dias anteriores':'Earlier days','Sem eventos esta semana':'Nothing on this week','Sem eventos nesta semana':'Nothing on that week','Sem eventos de {a} a {b}':'Nothing from {a} to {b}','Nada mais marcado':'Nothing else planned','Voltar ao início':'Back to top',
'Agenda':'Calendar','Ver dias anteriores ({n})':'Show earlier days ({n})','Ver dias anteriores':'Show earlier days','Ver mais 7 dias':'Show 7 more days','Esconder dias anteriores':'Hide earlier days',
'Que dias':'Which days','Outra data':'Another date','{n} dias escolhidos':'{n} days picked','A que horas':'What time','Hora certa':'Set time','Hora':'Time',
'Como da última vez: {s}':'Same as last time: {s}','Apagar só {d}':'Delete just {d}','Jantar fora':'Dinner out',
'Tens um convite à tua espera. Entra ou cria conta para te juntares.':'You have an invite waiting. Sign in or create an account to join.',
'Entra com o teu email. É a primeira vez? Escolhe uma palavra-passe e toca em Criar conta.':'Sign in with your email. First time here? Choose a password and tap Create account.',
'Palavra-passe (mínimo 6 caracteres)':'Password (at least 6 characters)',
'Entrar':'Sign in','Criar conta':'Create account','Esqueci-me da palavra-passe':'I forgot my password',
'Ao criar conta, aceitas a':'By creating an account, you accept the','nota de privacidade':'privacy note',
'Olá!':'Hi!','Vamos criar a vossa casa. Depois podes convidar o teu par.':'Let’s set up your home. Then you can invite your partner.',
'Como te chamas?':'What’s your name?','Nome da casa':'Home name','(opcional)':'(optional)','Ex.: A nossa casa':'E.g. Our place','Criar casa':'Create home',
'Um momento':'One moment','A abrir o convite…':'Opening the invite…','Juntar-me à casa':'Join the home','Terminar sessão':'Sign out',
'O teu nome aparece ao teu par nas tarefas e na Agenda.':'Your partner sees your name in tasks and in the Calendar.','Guardar':'Save',
'O que costumas adicionar?':'What do you usually add?',
'Escolhe o que se repete aí em casa. Ficam como tarefas rápidas, a um toque. Podes mudar quando quiseres nas definições.':'Pick what keeps coming up at home. They become quick tasks, one tap away. You can change them anytime in Settings.',
'Outra tarefa':'Another task','Adicionar':'Add','Continuar':'Continue',
'Convida o teu par':'Invite your partner',
'O Rembit funciona a dois: o que um adiciona, o outro vê logo. Envia-lhe o convite pelo WhatsApp ou como preferires.':'Rembit works as a pair: what one of you adds, the other sees straight away. Send the invite on WhatsApp or however you like.',
'Mensagem do convite':'Invite message','Partilhar convite':'Share invite','Fazer isto mais tarde':'Do this later',
'Ativar avisos':'Turn on reminders',
'Avisamos-te de manhã, ao almoço, ao fim do trabalho e à noite, só quando há algo para ti. Assim ninguém tem de lembrar o outro.':'We remind you in the morning, at lunch, after work and at night, only when there’s something for you. So nobody has to remind the other.',
'Agora não':'Not now','Põe o Rembit no ecrã inicial':'Add Rembit to your home screen',
'Fica como uma app normal, a um toque, e os avisos funcionam melhor.':'It works like a normal app, one tap away, and reminders work better.',
'Instalar':'Install','A carregar…':'Loading…',
'Definições':'Settings','Tarefas':'Tasks','Semana':'Week','Semana anterior':'Previous week','Semana seguinte':'Next week','Hoje':'Today','Ok':'OK',
'À espera do teu par':'Waiting for your partner','Convidar':'Invite','Vistas':'Views',
'O que é preciso fazer?':'What needs doing?','O que é preciso fazer':'What needs doing','Nova tarefa':'New task',
'Ou escolhe uma tarefa rápida':'Or pick a quick task','Quando':'When','A que altura':'What time of day','Adicionar tarefa':'Add task','Fechar':'Close',
'Novo evento, ex.: ginásio':'New event, e.g. gym','O quê':'What','Novo evento':'New event','Ou escolhe um evento rápido':'Or pick a quick event',
'Quem':'Who','Que dias':'Which days','Adicionar evento':'Add event','Cancelar':'Cancel',
'O teu nome':'Your name','Lembrar de novo':'Remind me again',
'Se ainda houver coisas por fazer, voltamos a avisar-te entre as 9h e as 22h30, de quanto em quanto tempo escolheres. Só muda para ti.':'If things are still open, we remind you again between 9:00 and 22:30, as often as you choose. Only changes it for you.',
'Quando o teu par mexe na lista':'When your partner updates the list',
'Avisamos-te quando adiciona uma tarefa para ti ou faz uma que te diz respeito. Nunca entre as 22h30 e as 8h.':'We let you know when they add a task for you or finish one that concerns you. Never between 22:30 and 8:00.',
'Tarefas rápidas':'Quick tasks','Aparecem quando adicionas uma tarefa. São as mesmas para os dois.':'They show up when you add a task. Shared by both of you.',
'Nova tarefa rápida':'New quick task','Eventos rápidos':'Quick events','Aparecem quando adicionas algo à Agenda.':'They show up when you add something to the Calendar.',
'Novo evento rápido':'New quick event','Convidar o teu par':'Invite your partner','A preparar o convite…':'Preparing the invite…',
'Mensagem':'Message','Copiar mensagem':'Copy message','Voltar':'Back','Desfazer':'Undo',
'Idioma':'Language','A app muda de idioma neste telemóvel. Os avisos chegam-te no idioma que escolheres.':'The app changes language on this phone. Your reminders come in the language you choose.',
'Os dois':'Both','Sem nome':'No name','Qualquer um':'Anyone',
'Amanhã':'Tomorrow','Outro dia':'Another day','Quando der':'Whenever',
'Qualquer altura':'Any time','Manhã':'Morning','Almoço':'Lunch','Fim do trabalho':'After work','Noite':'Night',
'De manhã':'Morning','Ao almoço':'Lunch','À noite':'Night',
'Dia todo':'All day','Tarde':'Afternoon','Dia da semana':'Day of the week','Escolher outro dia':'Pick another day',
'agora mesmo':'just now','há {n} min':'{n} min ago','há {n}h':'{n}h ago','ontem':'yesterday','há {n} dias':'{n} days ago',
'Não deu para guardar. Verifica a ligação e tenta outra vez.':'Couldn’t save that. Check your connection and try again.',
'Feita {ago}':'Done {ago}','Feita por ti {ago}':'Done by you {ago}','Feita por {name} {ago}':'Done by {name} {ago}',
'Atrasada desde ontem':'Late since yesterday','Atrasada há {n} dias':'{n} days late','Até {d}':'By {d}',
'Desmarcar':'Untick','Marcar como feita':'Mark as done','Mais à frente':'Later on',
'{a} de {b} feitas':'{a} of {b} done','Tudo em dia. Nada para lembrar.':'All caught up. Nothing to remember.',
'Esconder próximos dias':'Hide upcoming days','Ver próximos dias ({n})':'Show upcoming days ({n})',
'Ver feitas nos últimos 7 dias ({n})':'Show done in the last 7 days ({n})','Esconder feitas nos últimos 7 dias ({n})':'Hide done in the last 7 days ({n})',
'{n} para hoje':'{n} for today',' · {n} atrasada':' · {n} late',' · {n} atrasadas':' · {n} late','Tudo em dia':'All caught up',
'Menos uma: {t}':'One less: {t}','Escreve ou escolhe o que é preciso fazer':'Type or pick what needs doing',
'Ainda a ligar… tenta daqui a uns segundos.':'Still connecting… try again in a few seconds.','Escolhe o dia':'Pick the day',
'Adicionada: {t}':'Added: {t}','Adicionada para amanhã: {t}':'Added for tomorrow: {t}','Adicionada para {d}: {t}':'Added for {d}: {t}',
'{a} a {b}':'{a} to {b}','Esta semana':'This week','Próxima semana':'Next week','Semana passada':'Last week','Nada marcado':'Nothing planned',
'Escreve ou escolhe o que é':'Type or pick what it is','Escolhe pelo menos um dia':'Pick at least one day','Adicionado: {t}':'Added: {t}',
'Repetir todas as semanas':'Repeat every week',
'Agora: {d}':'Now: {d}','Está marcada para {d}. Escolhe outra opção para mudar.':'It’s set for {d}. Pick another option to change it.',
'Quem faz':'Who does it','Repete':'Repeats','Todas as semanas':'Every week','Só uma vez':'Just once','Em que dias':'Which days','Que dia':'Which day',
'Semana de {d}':'Week of {d}','Tarefa':'Task','Evento':'Event','Editar tarefa':'Edit task','Editar evento':'Edit event','O quê?':'What?',
'Ex.: pôr roupa a lavar':'E.g. start the laundry','Ex.: ginásio, escritório':'E.g. gym, office','Apagar tarefa':'Delete task',
'Saltar só {d}':'Skip just {d}','Apagar de todas as semanas':'Delete from every week','Apagar evento':'Delete event',
'Não deu para apagar. Verifica a ligação e tenta outra vez.':'Couldn’t delete that. Check your connection and try again.',
'Apagada: {t}':'Deleted: {t}','Apagado: {t}':'Deleted: {t}','Não acontece neste dia':'Skipped that day','Escreve o que é':'Type what it is',
'Nomes guardados':'Names saved','Não':'No','Vamos lembrar-te de novo ao longo do dia':'We’ll remind you again during the day',
'Só os avisos habituais':'Just the usual reminders','Avisar-me':'Let me know','Não avisar':'Don’t',
'Vamos avisar-te do que o teu par fizer':'We’ll let you know what your partner does','Já não te avisamos do que o teu par fizer':'We won’t tell you what your partner does anymore',
'Remover {q}':'Remove {q}','Tens de ficar com pelo menos uma':'Keep at least one','Essa já existe':'That one already exists','Já tens 20, o máximo':'You already have 20, the maximum',
'O teu par':'Your partner','{name} está na casa contigo.':'{name} shares this home with you.','Ainda não há mais ninguém na casa.':'Nobody else has joined yet.',
'Não deu para criar o convite. Tenta outra vez daqui a pouco.':'Couldn’t create the invite. Try again in a bit.',
'Criei o nosso Rembit. Assim nenhum de nós tem de lembrar o outro da roupa, do lixo e afins. Entra aqui: {link}':'I set up our Rembit. That way neither of us has to remind the other about laundry, bins and the rest. Join here: {link}',
'O link funciona até {d} e só uma vez. Podes mudar a mensagem antes de enviar.':'The link works until {d}, once only. You can change the message before sending.',
'Mensagem copiada':'Message copied','Seleciona e copia a mensagem':'Select and copy the message',
'O email ou a palavra-passe não estão certos. Tenta outra vez ou toca em Esqueci-me da palavra-passe.':'The email or password isn’t right. Try again or tap I forgot my password.',
'Ainda não há conta com este email. Toca em "Criar conta".':'There’s no account with this email yet. Tap "Create account".',
'Já existe conta com este email. Toca em "Entrar".':'There’s already an account with this email. Tap "Sign in".',
'A palavra-passe precisa de pelo menos 6 caracteres.':'The password needs at least 6 characters.','Esse email não parece válido.':'That email doesn’t look right.',
'Parece que estás sem internet. Tenta outra vez quando tiveres ligação.':'Looks like you’re offline. Try again when you have a connection.',
'Não deu para entrar. Tenta outra vez daqui a pouco.':'Couldn’t sign in. Try again in a bit.',
'Escreve o teu email acima e toca outra vez aqui.':'Type your email above and tap here again.',
'Se existir uma conta com este email, enviámos um link para criares uma nova palavra-passe. Vê também o spam.':'If there’s an account with this email, we’ve sent a link to set a new password. Check your spam too.',
'Não deu para criar a casa. Verifica a ligação e tenta outra vez.':'Couldn’t create the home. Check your connection and try again.',
'Este convite já não funciona':'This invite no longer works','Já foi usado ou passou o prazo. Pede um convite novo a quem to enviou.':'It’s been used or has expired. Ask whoever sent it for a new one.',
'{name} convidou-te para partilharem a casa:':'{name} invited you to share your home:','{name} convidou-te para o Rembit.':'{name} invited you to Rembit.',
'Não deu para te juntar à casa. O convite pode ter expirado: pede um novo.':'Couldn’t add you to the home. The invite may have expired: ask for a new one.',
'Já fazes parte de uma casa, por isso não usámos este convite.':'You’re already part of a home, so we didn’t use this invite.',
'Não deu para carregar a lista. Fecha a app e abre outra vez.':'Couldn’t load the list. Close the app and open it again.',
'Os avisos estão bloqueados neste telemóvel. Para os ligar: Chrome › ⋮ › Definições › Definições de sites › Notificações.':'Reminders are blocked on this phone. To turn them on: Chrome › ⋮ › Settings › Site settings › Notifications.',
'Avisos ativados neste telemóvel':'Reminders on for this phone','Não deu para ativar os avisos. Tenta outra vez.':'Couldn’t turn on reminders. Try again.',
'Passo {a} de {b}':'Step {a} of {b}','As tuas':'Yours','Escolhe pelo menos uma tarefa':'Pick at least one task',
'Não deu para criar o convite. Podes fazê-lo mais tarde nas definições.':'Couldn’t create the invite. You can do it later in Settings.',
'Mensagem copiada. Cola-a no WhatsApp.':'Message copied. Paste it into WhatsApp.',
'<li>No Safari, toca em <b>Partilhar</b> (o quadrado com uma seta para cima).</li><li>Escolhe <b>Adicionar ao ecrã principal</b>.</li><li>Toca em <b>Adicionar</b>.</li>':'<li>In Safari, tap <b>Share</b> (the square with an arrow pointing up).</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li>',
'<li>No Chrome, toca em <b>⋮</b> no canto superior direito.</li><li>Escolhe <b>Instalar app</b> ou <b>Adicionar ao ecrã principal</b>.</li>':'<li>In Chrome, tap <b>⋮</b> in the top right corner.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li>',
'Adiciona a primeira tarefa: escreve-a ou toca numa tarefa rápida.':'Add your first task: type it or tap a quick task.',
'Isto é o que há para fazer cá em casa. Quando fizeres alguma coisa, toca no quadrado.':'This is what needs doing at home. When you do something, tap the square.',
'Quando a fizeres, toca no quadrado. O teu par vê logo.':'When it’s done, tap the square. Your partner sees it straight away.',
'Aqui ficam as coisas com dia certo: ginásio, escritório, jantares. Toca no + para adicionar.':'This is for things on set days: gym, office, dinners. Tap + to add one.',
'Roupa':'Laundry','Cozinha':'Kitchen','Lixo':'Bins','Animais':'Pets','Compras':'Shopping','Casa':'Home',
'Pôr a roupa a lavar':'Start the laundry','Estender a roupa':'Hang the laundry','Apanhar a roupa':'Bring in the laundry','Lavar os lençóis':'Wash the sheets','Lavar as toalhas':'Wash the towels',
'Pôr a loiça a lavar':'Run the dishwasher','Arrumar a loiça':'Put the dishes away','Limpar a cozinha':'Clean the kitchen',
'Levar o lixo':'Take out the bins','Levar a reciclagem':'Take out the recycling',
'Dar comida aos animais':'Feed the pets','Passear o cão':'Walk the dog','Comprar comida para os animais':'Buy pet food',
'Fazer compras':'Do the shopping','Encher o frigorífico':'Restock the fridge','Regar as plantas':'Water the plants','Aspirar':'Hoover',
'Ginásio':'Gym','Escritório':'Office'
}};

// Texto traduzido. Variáveis entre chavetas: t('Feita {ago}',{ago:'…'})
function t(s,v){
  let r=(LANG!=='pt'&&TR[LANG][s])||s;
  if(v)r=r.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m);
  return r;
}

const tr=t;   // para usar onde existe uma variável local chamada t

// Traduz o HTML estático: textos e atributos cujo texto em português é uma chave.
function applyI18n(root){
  document.documentElement.lang={pt:'pt-PT',es:'es-ES',en:'en'}[LANG];
  if(LANG==='pt')return;
  const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  for(const n of nodes){const k=n.nodeValue.trim();if(k&&TR[LANG][k])n.nodeValue=n.nodeValue.replace(k,TR[LANG][k])}
  for(const el of (root||document.body).querySelectorAll('[placeholder],[aria-label],[alt]'))
    for(const a of ['placeholder','aria-label','alt']){const v=el.getAttribute(a);if(v&&TR[LANG][v])el.setAttribute(a,TR[LANG][v])}
  for(const a of document.querySelectorAll('a[href="privacy.html"]'))a.href='privacy-'+LANG+'.html';
}
applyI18n();
