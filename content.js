"use strict";

// Cada paso combina una comprobación con la decisión que habilita.
const guides = [
  {
    id: "conectividad",
    commands: ["ipconfig", "gateway", "ip-remota", "dns", "puerto", "ruta"],
    commandIntro:
      "Empezá por saber si falla un solo equipo o varios. Estas pruebas siguen el recorrido de una conexión IPv4. Usá el resultado de cada una para elegir la siguiente y reemplazá las direcciones de ejemplo por las del ticket.",
    group: "Redes",
    icon: "wifi",
    title: "Sin conexión a internet",
    description:
      "Revisá el enlace, la dirección IP y la puerta de enlace del equipo.",
    terms: "wifi ethernet dhcp cable router internet ipconfig",
    script: "red",
    steps: [
      [
        "Delimitá el alcance",
        "Probá el mismo sitio desde otro equipo en la misma red. Si falla en ambos, revisá el punto de acceso o el enlace compartido. Si falla solo en uno, seguí en ese equipo.",
      ],
      [
        "Identificá la interfaz en uso",
        "Confirmá el nombre de la Wi-Fi o el enlace del cable. Consultá la configuración de esa interfaz con el script de red. Si usás VPN, distinguí su adaptador del físico.",
      ],
      [
        "Interpretá la configuración",
        "En una red IPv4 con DHCP, una dirección 169.254.x.x sin puerta de enlace sugiere que el equipo se autoasignó una IP. Compará con otro cliente del mismo segmento. Si la configuración es válida, probá llegar al router y luego al servicio. Un ping sin respuesta también puede indicar que se filtra ICMP.",
      ],
      [
        "Verificá la recuperación",
        "Repetí desde el equipo afectado la acción original. Registrá la interfaz, la IP observada y si otros equipos del mismo segmento podían navegar.",
      ],
    ],
    quiz: [
      "La notebook tiene 169.254.8.4 y no muestra puerta de enlace. La red usa DHCP. ¿Qué compararías primero?",
      [
        "La configuración IP de otro equipo en esa Wi-Fi",
        "La caché del navegador",
      ],
      0,
      "Otro cliente ayuda a distinguir una falla local de un problema de DHCP compartido.",
      "La caché del navegador no explica esa configuración IP. Volvé a observar la interfaz.",
    ],
  },
  {
    id: "dns",
    commands: ["dns", "puerto", "rutas"],
    group: "Redes",
    icon: "globe",
    title: "La intranet no abre",
    description:
      "Separá la resolución de nombres del acceso al servicio por VPN.",
    terms: "vpn dns intranet https sitio nombre puerto",
    script: "servicio",
    steps: [
      [
        "Confirmá el destino",
        "Pedí la URL exacta y comprobá si requiere VPN. Anotá el nombre y el puerto documentado del servicio.",
      ],
      [
        "Resolvé el nombre",
        "Usá el script con el nombre del servidor. Compará las direcciones devueltas con las esperadas en esa red. Si no resuelve, verificá el nombre y los DNS asignados por la VPN.",
      ],
      [
        "Comprobá el servicio",
        "Si el nombre es correcto, observá la dirección usada y el resultado TCP. Un fallo puede involucrar rutas, filtrado o el servidor. Si conecta, abrí la URL exacta y registrá el error de certificado, acceso o aplicación que aparezca.",
      ],
    ],
    quiz: [
      "El nombre devuelve la IP esperada y la conexión TCP al 443 funciona. El navegador muestra 403. ¿Qué revisarías?",
      ["El cable Ethernet", "La autorización en la aplicación"],
      1,
      "El servidor respondió por HTTP. Revisá con qué cuenta se accede y qué permisos requiere la URL.",
      "Ya hay una respuesta del servicio. El código 403 orienta la prueba hacia el acceso a ese recurso.",
    ],
  },
  {
    id: "rendimiento",
    commands: ["procesos", "version", "disco"],
    group: "Sistema",
    icon: "activity",
    title: "El equipo está lento",
    description: "Observá qué recurso se satura mientras ocurre la demora.",
    terms: "pc lenta ram cpu memoria disco procesos",
    script: "recursos",
    steps: [
      [
        "Reproducí la demora",
        "Pedí al usuario que repita la operación y anotá cuánto tarda. Confirmá si afecta a una sola aplicación o también al resto del escritorio.",
      ],
      [
        "Tomá una muestra",
        "Abrí el Administrador de tareas durante la demora. Revisá CPU, memoria y disco. El script complementario muestra los procesos con más CPU y memoria en tres muestras sucesivas.",
      ],
      [
        "Contrastá en reposo",
        "Compará con el equipo en reposo. Si un proceso mantiene alto consumo solo durante la demora, registrá su nombre y el recurso afectado. Repetí la operación para confirmar la relación.",
      ],
    ],
    quiz: [
      "La PC se traba al abrir un informe, pero en reposo el consumo es bajo. ¿Cuándo conviene medir?",
      ["Después de reiniciarla", "Mientras se abre el informe"],
      1,
      "Medir durante la demora permite correlacionarla con el consumo del proceso.",
      "Reiniciar cambia las condiciones y puede ocultar el síntoma. Probá capturarlo en el momento.",
    ],
  },
  {
    id: "almacenamiento",
    commands: ["disco"],
    group: "Sistema",
    icon: "drive",
    title: "Espacio insuficiente",
    description:
      "Compará el espacio disponible con el requisito de instalación.",
    terms: "disco lleno almacenamiento actualización instalar espacio libre",
    script: "espacio",
    steps: [
      [
        "Identificá las unidades necesarias",
        "Leé el mensaje del instalador. Anotá la unidad de destino, el espacio que pide y si también necesita espacio temporal en la unidad del sistema.",
      ],
      [
        "Compará el espacio",
        "Ejecutá el informe de volúmenes. Buscá la letra correspondiente y compará el espacio libre y el requerido usando la misma unidad de medida.",
      ],
      [
        "Verificá el siguiente intento",
        "Si falta espacio, acordá con el usuario qué contenido puede mover o liberar. Volvé a medir antes de repetir la instalación y registrá el resultado.",
      ],
    ],
    quiz: [
      "El instalador requiere 8 GiB en C:. Hay 3 GiB libres en C: y 90 GiB en D:. ¿Cuánto falta en C:?",
      ["5 GiB", "0 GiB"],
      0,
      "Faltan 5 GiB en la unidad que usará el instalador.",
      "El espacio libre de otra unidad no se suma automáticamente al destino seleccionado.",
    ],
  },
  {
    id: "impresion",
    commands: ["cola", "impresoras", "trabajos"],
    group: "Periféricos",
    icon: "printer",
    title: "La impresora no imprime",
    description:
      "Seguí el trabajo desde la cola de Windows hasta la impresora.",
    terms: "impresión spooler cola papel periféricos",
    script: "impresion",
    steps: [
      [
        "Probá el mismo dispositivo",
        "Confirmá qué impresora eligió el usuario. Pedí una prueba desde otro equipo a esa misma impresora para conocer el alcance.",
      ],
      [
        "Inspeccioná la cola",
        "Revisá el servicio de impresión y los trabajos pendientes con el script. Si el trabajo nunca entra, revisá la aplicación y la cola elegida. Si permanece pendiente, anotá su estado.",
      ],
      [
        "Comprobá el dispositivo",
        "Buscá mensajes de papel, atasco o desconexión en la pantalla. Después de resolver la causa, verificá que salga el documento y que la cola avance.",
      ],
    ],
    quiz: [
      "Otros usuarios imprimen en el mismo dispositivo. El documento ni siquiera aparece en la cola esperada. ¿Por dónde empezás?",
      ["Cambiar el tóner", "Revisar la impresora elegida en la aplicación"],
      1,
      "Una cola distinta explica por qué el trabajo no llega al dispositivo esperado.",
      "El dispositivo imprime para otros usuarios. Primero seguí el recorrido del trabajo local.",
    ],
  },
  {
    id: "aplicaciones",
    commands: ["eventos", "procesos", "version"],
    group: "Aplicaciones",
    icon: "window",
    title: "Una aplicación se cierra",
    description: "Relacioná el fallo con su hora y con los eventos de Windows.",
    terms: "programa cierre error aplicación correo crash outlook registro",
    script: "eventos",
    steps: [
      [
        "Capturá el síntoma",
        "Registrá la aplicación, su versión, la acción exacta y la hora local del cierre. Si existe versión web, probá la misma cuenta allí.",
      ],
      [
        "Buscá eventos cercanos",
        "Consultá los errores del registro Aplicación alrededor de la hora anotada. Buscá qué proceso o módulo menciona el mensaje y si corresponde al programa afectado.",
      ],
      [
        "Probá la relación",
        "Repetí la operación con un documento de prueba y comprobá si vuelve a aparecer el mismo evento. Adjuntá al ticket la hora, el origen y el identificador relevantes.",
      ],
    ],
    quiz: [
      "Hay tres errores en el registro a la misma hora. ¿Cuál investigás primero?",
      [
        "El que identifica el proceso que se cerró",
        "El de número de evento más alto",
      ],
      0,
      "La coincidencia del proceso y la hora orienta la investigación. La repetición ayuda a confirmarla.",
      "El número identifica un tipo de evento dentro de su origen, no su relevancia para este cierre.",
    ],
  },
  {
    id: "encendido",
    group: "Hardware",
    icon: "monitor",
    title: "El equipo no enciende",
    description: "Diferenciá una falla de energía, de imagen o de arranque.",
    terms: "energía pantalla negra pc no prende fuente monitor arranque bios",
    steps: [
      [
        "Buscá señales de energía",
        "Observá luces, ventiladores o indicadores del cargador. Si no hay señales, comprobá la toma y los cables externos con elementos compatibles.",
      ],
      [
        "Aislá la salida de video",
        "Si hay señales de energía, revisá alimentación y entrada seleccionada del monitor. Probá una pantalla o cable externo conocido y compatible.",
      ],
      [
        "Ubicá la etapa de arranque",
        "Si aparece el logotipo del fabricante, anotá lo que sucede después. Un mensaje sobre el dispositivo de arranque orienta hacia almacenamiento o sistema. Registrá el error exacto antes de escalar.",
      ],
    ],
    quiz: [
      "Aparece el logotipo del fabricante y luego un mensaje de dispositivo de arranque ausente. ¿Qué etapa revisarías?",
      ["La toma de corriente", "La detección del disco de arranque"],
      1,
      "El equipo ya mostró imagen. El mensaje sitúa la comprobación en el arranque desde disco.",
      "La presencia de imagen y el mensaje permiten avanzar hacia el dispositivo de arranque.",
    ],
  },
  {
    id: "permisos",
    commands: ["identidad", "grupos", "politicas"],
    group: "Accesos",
    icon: "key",
    title: "Acceso denegado a una carpeta",
    description: "Distinguí problemas de identidad, alcance y permisos.",
    terms:
      "permisos login usuario clave credenciales carpeta compartida acceso denegado",
    steps: [
      [
        "Leé el error exacto",
        "Pedí la ruta completa y el mensaje. Una ruta que no se encuentra, una solicitud de credenciales y un acceso denegado orientan a pruebas diferentes.",
      ],
      [
        "Confirmá identidad y alcance",
        "Verificá qué cuenta usa la sesión o conexión al recurso. Comprobá si puede abrir otros recursos previstos para su rol y si otra persona autorizada llega a la misma carpeta con su propia cuenta.",
      ],
      [
        "Contrastá el acceso esperado",
        "Confirmá el rol con el responsable del recurso. Si corresponde, pedí verificar permisos efectivos de la carpeta y del recurso compartido. Registrá ruta, identidad y resultado para escalar.",
      ],
    ],
    quiz: [
      "El usuario puede leer archivos en la carpeta, pero falla al crear uno nuevo. ¿Qué comprobarías?",
      ["El permiso efectivo de escritura", "Si el monitor está conectado"],
      0,
      "Leer y crear archivos requieren permisos distintos. Contrastá el permiso de escritura con el rol autorizado.",
      "El síntoma ya está delimitado a una operación sobre la carpeta.",
    ],
  },
  {
    id: "inicio-sesion",
    group: "Accesos",
    icon: "key",
    title: "No puedo iniciar sesión",
    description:
      "Ubicá la falla en la cuenta, el dispositivo o el segundo factor.",
    terms:
      "login contraseña clave mfa segundo factor autenticador bloqueo correo usuario",
    steps: [
      [
        "Identificá dónde se corta el acceso",
        "Registrá el servicio, la cuenta esperada, la hora con zona horaria y el mensaje exacto. Distinguí entre el ingreso a Windows y el acceso a una aplicación.",
      ],
      [
        "Comprobá el factor que falla",
        "Preguntá si se aceptó la contraseña y qué método de verificación se ofreció. Si la notificación nunca llegó, revisá conectividad y métodos alternativos ya registrados. El usuario introduce sus propias credenciales.",
      ],
      [
        "Recuperá y verificá con el usuario",
        "Ante un bloqueo o la pérdida del teléfono, seguí el procedimiento de verificación de identidad de la organización. Si escalás, incluí el identificador de correlación cuando aparezca. Confirmá el acceso al servicio original.",
      ],
    ],
    quiz: [
      "El usuario perdió su teléfono y pide registrar otro para MFA. ¿Qué hacés primero?",
      [
        "Verificar su identidad por el procedimiento de recuperación",
        "Pedirle que te dicte su contraseña",
      ],
      0,
      "La recuperación debe vincular el nuevo método con la identidad correcta.",
      "Una contraseña compartida expone la cuenta. Usá el procedimiento de recuperación.",
    ],
  },
  {
    id: "archivo",
    group: "Sistema",
    icon: "drive",
    title: "Falta un archivo o se sobrescribió",
    description:
      "Localizá la copia correcta y comprobá la recuperación con el usuario.",
    terms:
      "datos backup respaldo papelera onedrive versiones archivo borrado sincronización",
    steps: [
      [
        "Ubicá el archivo",
        "Pedí nombre, ruta, última hora conocida y si estaba en el disco, una carpeta compartida o OneDrive. En una carpeta sincronizada, comprobá también el estado en la web con la cuenta correcta.",
      ],
      [
        "Elegí la fuente de recuperación",
        "Para un archivo eliminado, buscá en la papelera correspondiente. Para un documento sobrescrito, revisá el historial de versiones si está disponible. Si faltan copias, consultá el respaldo y su fecha con el responsable.",
      ],
      [
        "Validá la copia",
        "Cuando sea posible, recuperá con otro nombre o en una carpeta alternativa. Pedí que el usuario abra la copia y confirme su contenido antes de reemplazar el archivo actual.",
      ],
    ],
    quiz: [
      "El archivo sigue en OneDrive pero tiene cambios incorrectos de hoy. ¿Qué revisarías primero?",
      ["La cola de impresión", "El historial de versiones del documento"],
      1,
      "Una versión anterior puede contener los datos previos al cambio.",
      "El archivo existe. Buscá la versión anterior al cambio.",
    ],
  },
  {
    id: "correo-sospechoso",
    group: "Seguridad",
    icon: "key",
    title: "Recibí un correo sospechoso",
    description:
      "Determiná si hubo interacción y reportá el mensaje por el canal correcto.",
    terms:
      "phishing seguridad enlace adjunto correo fraude credenciales incidente",
    steps: [
      [
        "Averiguá qué ocurrió",
        "Preguntá si solo recibió el mensaje, si abrió un enlace o adjunto, o si ingresó credenciales. Registrá la hora y el equipo afectado. Conservá el mensaje original.",
      ],
      [
        "Reportá desde el canal oficial",
        "Usá la función de reporte del cliente o el canal de seguridad de la organización. Evitá abrir el enlace para probarlo y compartí la evidencia por el medio indicado.",
      ],
      [
        "Escalá según el impacto",
        "Si ingresó credenciales o ejecutó un archivo, contactá de inmediato al equipo de seguridad con los hechos y las acciones tomadas. Para una cuenta expuesta, seguí el procedimiento de recuperación y revocación de sesiones.",
      ],
    ],
    quiz: [
      "El usuario escribió su contraseña en la página del correo. ¿Qué dato cambia la prioridad?",
      ["El tamaño del mensaje", "La posible exposición de la cuenta"],
      1,
      "Informá la interacción y la hora para que seguridad inicie la contención.",
      "El dato decisivo es qué información entregó o qué ejecutó el usuario.",
    ],
  },
];
