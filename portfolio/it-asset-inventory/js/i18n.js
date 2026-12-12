// Interface texts in English and Spanish. The API itself (validation messages, audit details, stored data)
// answers in English; only the interface around it is translated here.

const en = {
  'app.title': 'IT Asset Inventory',
  'app.skip': 'Skip to content',
  'app.loading': 'Loading…',
  'app.footer': 'Personal practice project · Java 21, no frameworks · fictional company, sample data',
  'app.lang': 'Español',
  'app.langLabel': 'Cambiar a español',
  'app.themeDark': 'Dark mode',
  'app.themeLight': 'Light mode',
  'app.themeLabel': 'Switch colour theme',
  'app.notFound': 'Page not found',
  'app.notFoundShort': 'Not found',
  'app.error': 'Something went wrong',
  'app.back': 'Back to the dashboard',
  'app.unexpected': 'Unexpected error',
  'app.offline': 'Cannot reach the server. Is it still running?',
  'app.requestFailed': 'Request failed ({status})',

  'demo.badge': 'Demo',
  'demo.banner': 'Read-only demo with fictional data (snapshot of {date}). Saving, importing and deleting are switched off; search, sorting and CSV export work.',
  'guide.title': 'New here? A 30-second tour',
  'guide.what': 'This is an inventory of office IT equipment for a fictional company in Madrid: laptops, monitors, phones, who holds what, warranties and repairs. It is a practice project written in Java with no frameworks, and this page is a read-only copy of its web interface. There is no login: just click around. All names and figures are made up, and the dates are moved to be relative to today.',
  'guide.step1': 'Open {link}, type "dell" or "remote" in the search box, filter by status and click a column title to sort.',
  'guide.step1Link': 'Assets',
  'guide.step2': 'Open any asset to see who has had it, its warranty and its repair history.',
  'guide.step3': 'Check the {link}: every change in the real app leaves a trace there.',
  'guide.step3Link': 'audit log',
  'guide.step4': 'Press "Add asset" to see the real form; saving is disabled in this demo. Tip: press / to jump to the search box.',
  'guide.hide': 'Hide the guide',
  'guide.show': 'Show the guide',
  'demo.readonly': 'Read-only demo: nothing is saved here. Run the Java app to try this for real.',

  'nav.label': 'Main',
  'nav.dashboard': 'Dashboard',
  'nav.assets': 'Assets',
  'nav.employees': 'Employees',
  'nav.audit': 'Audit log',

  'type.LAPTOP': 'Laptop', 'type.DESKTOP': 'Desktop', 'type.MONITOR': 'Monitor', 'type.PRINTER': 'Printer',
  'type.PHONE': 'Phone', 'type.NETWORK_DEVICE': 'Network device', 'type.SERVER': 'Server', 'type.PERIPHERAL': 'Peripheral',
  'status.IN_STOCK': 'In stock', 'status.ASSIGNED': 'Assigned', 'status.IN_REPAIR': 'In repair', 'status.RETIRED': 'Retired',
  'action.CREATE': 'Created', 'action.UPDATE': 'Updated', 'action.DELETE': 'Deleted', 'action.STATUS': 'Status change',
  'action.ASSIGN': 'Assigned', 'action.RETURN': 'Returned', 'action.MAINTENANCE': 'Maintenance',
  'entity.Asset': 'Asset', 'entity.Employee': 'Employee',

  'common.all': 'All',
  'common.cancel': 'Cancel',
  'common.confirm': 'Confirm',
  'common.save': 'Save',
  'common.saveChanges': 'Save changes',
  'common.edit': 'Edit',
  'common.delete': 'Delete',
  'common.close': 'Close',
  'common.current': 'Current',
  'common.newestFirst': 'Newest first',
  'common.noData': 'No data yet.',

  'f.tag': 'Tag', 'f.type': 'Type', 'f.brand': 'Brand', 'f.model': 'Model', 'f.brandModel': 'Brand / model',
  'f.serial': 'Serial number', 'f.status': 'Status', 'f.assignedTo': 'Assigned to', 'f.location': 'Location',
  'f.purchased': 'Purchased', 'f.warrantyEnds': 'Warranty ends', 'f.cost': 'Cost', 'f.notes': 'Notes',
  'f.asset': 'Asset', 'f.employee': 'Employee', 'f.assigned': 'Assigned', 'f.returned': 'Returned', 'f.note': 'Note',
  'f.date': 'Date', 'f.description': 'Description', 'f.id': 'ID', 'f.name': 'Name', 'f.department': 'Department',
  'f.email': 'Email', 'f.assetsHeld': 'Assets held', 'f.daysLeft': 'Days left',

  'dash.title': 'Dashboard',
  'dash.subtitle': 'Office equipment of a fictional company in Madrid: {assets} devices, {employees} people.',
  'dash.browse': 'Browse assets',
  'dash.value': 'Inventory value',
  'dash.valueNote': 'Purchase cost, retired assets excluded',
  'dash.assets': 'Assets',
  'dash.assetsNote': '{assigned} assigned · {stock} in stock',
  'dash.warranty': 'Warranties ending soon',
  'dash.warrantyNote': 'within {days} days · {expired} already expired',
  'dash.maintenance': 'Maintenance spend',
  'dash.maintenanceNote': '{repair} in repair right now',
  'dash.byStatus': 'Where the equipment is',
  'dash.statusChart': 'Share of assets by status',
  'dash.byLocation': 'By location',
  'dash.byType': 'By type',
  'dash.colCount': 'Units',
  'dash.colValue': 'Value',
  'dash.warrantyTable': 'Warranties ending in the next {days} days',
  'dash.warrantyEmpty': 'Nothing expires in this window.',
  'dash.activity': 'Latest changes',
  'dash.activityAll': 'See the whole audit log',
  'dash.days': '{n} d',

  'assets.title': 'Assets',
  'assets.import': 'Import CSV',
  'assets.export': 'Export CSV',
  'assets.add': 'Add asset',
  'assets.search': 'Search',
  'assets.searchHint': 'Tag, brand, serial, person…',
  'assets.filterLabel': 'Filter assets',
  'assets.apply': 'Apply',
  'assets.clear': 'Clear',
  'assets.none': 'No assets match these filters. Try a shorter search or clear the filters.',
  'assets.showing': 'Showing {first}–{last} of {total} assets',
  'assets.page': 'Page {page} of {pages}',
  'assets.pagination': 'Pagination',
  'assets.prev': 'Previous',
  'assets.next': 'Next',
  'assets.exported': 'CSV exported (current filters applied)',
  'assets.importTitle': 'Import assets from CSV',
  'assets.importHelp': 'Required columns: type, brand, model, serial, location, purchaseDate, cost. Optional: warrantyEnd, notes. Rows with errors are skipped and listed below; valid rows are still imported.',
  'assets.importFile': 'CSV file',
  'assets.importDo': 'Import',
  'assets.importChoose': 'Choose a CSV file first.',
  'assets.importResult': 'Imported {imported} row(s); {failed} failed.',
  'assets.importLine': 'Line {row}: {message}',
  'assets.importToast': 'Imported {n} asset(s)',

  'detail.back': '← All assets',
  'detail.return': 'Return',
  'detail.assign': 'Assign',
  'detail.changeStatus': 'Change status',
  'detail.logMaintenance': 'Log maintenance',
  'detail.retired': 'This asset is retired. Retirement is final, so it can no longer be edited, assigned or serviced.',
  'detail.history': 'Assignment history',
  'detail.neverAssigned': 'This asset has never been assigned.',
  'detail.maintenance': 'Maintenance',
  'detail.noMaintenance': 'No maintenance recorded.',
  'detail.deleteTitle': 'Delete {tag}?',
  'detail.deleteText': 'This permanently removes the asset. It is only possible when the asset has no assignment or maintenance history; otherwise retire it instead.',
  'detail.deleted': '{tag} deleted',

  'emp.title': 'Employees',
  'emp.add': 'Add employee',
  'emp.none': 'No employees yet.',
  'emp.count': '{n} employees',
  'emp.back': '← All employees',
  'emp.current': 'Assets currently held',
  'emp.nothing': 'Nothing assigned right now.',
  'emp.history': 'Assignment history',
  'emp.noHistory': 'No assignments yet.',
  'emp.deleteTitle': 'Delete {name}?',
  'emp.deleteText': 'Only possible when this person has never had an asset assigned.',
  'emp.deleted': 'Employee deleted',

  'audit.title': 'Audit log',
  'audit.none': 'Nothing recorded yet.',
  'audit.caption': 'Last {n} changes, newest first. Details are stored in English, as the API wrote them.',
  'audit.when': 'When', 'audit.action': 'Action', 'audit.entity': 'Entity', 'audit.details': 'Details',

  'form.addAsset': 'Add asset',
  'form.editAsset': 'Edit {tag}',
  'form.createAsset': 'Create asset',
  'form.serialHint': 'Must be unique (not case sensitive).',
  'form.purchaseDate': 'Purchase date',
  'form.warrantyHint': 'Optional. Cannot be before the purchase date.',
  'form.cost': 'Cost (EUR)',
  'form.costHint': 'Up to 2 decimals, e.g. 1299.90',
  'form.updated': '{tag} updated',
  'form.created': '{tag} created',
  'form.assignTitle': 'Assign {tag}',
  'form.chooseEmployee': 'Choose an employee…',
  'form.assignedOn': 'Assigned on',
  'form.assigned': '{tag} assigned',
  'form.returnTitle': 'Return {tag}',
  'form.returnIntro': 'Currently with {name}.',
  'form.anEmployee': 'an employee',
  'form.returnedOn': 'Returned on',
  'form.statusAfter': 'Status after return',
  'form.retiredFinal': 'Retired (final)',
  'form.recordReturn': 'Record return',
  'form.returned': '{tag} returned',
  'form.statusTitle': 'Change status of {tag}',
  'form.statusIntro': 'Retiring an asset is final. To mark an asset as assigned, use "Assign".',
  'form.newStatus': 'New status',
  'form.statusChanged': '{tag} status changed',
  'form.maintTitle': 'Log maintenance for {tag}',
  'form.whatDone': 'What was done',
  'form.maintCostHint': 'Use 0 if there was no charge.',
  'form.addRecord': 'Add record',
  'form.maintAdded': 'Maintenance record added',
  'form.addEmployee': 'Add employee',
  'form.editEmployee': 'Edit {name}',
  'form.fullName': 'Full name',
  'form.createEmployee': 'Create employee',
  'form.employeeUpdated': 'Employee updated',
  'form.employeeAdded': '{name} added',
};

const es = {
  'app.title': 'Inventario de equipos',
  'app.skip': 'Saltar al contenido',
  'app.loading': 'Cargando…',
  'app.footer': 'Proyecto personal de práctica · Java 21, sin frameworks · empresa ficticia, datos de ejemplo',
  'app.lang': 'English',
  'app.langLabel': 'Switch to English',
  'app.themeDark': 'Modo oscuro',
  'app.themeLight': 'Modo claro',
  'app.themeLabel': 'Cambiar entre tema claro y oscuro',
  'app.notFound': 'Página no encontrada',
  'app.notFoundShort': 'No encontrado',
  'app.error': 'Algo ha fallado',
  'app.back': 'Volver al panel',
  'app.unexpected': 'Error inesperado',
  'app.offline': 'No se puede conectar con el servidor. ¿Sigue en marcha?',
  'app.requestFailed': 'La petición ha fallado ({status})',

  'demo.badge': 'Demo',
  'demo.banner': 'Demo de solo lectura con datos ficticios (copia del {date}). No se puede guardar, importar ni borrar; la búsqueda, el orden y la exportación a CSV sí funcionan.',
  'guide.title': '¿Primera vez? Un recorrido de 30 segundos',
  'guide.what': 'Es un inventario de equipos informáticos de oficina para una empresa ficticia de Madrid: portátiles, monitores, teléfonos, quién tiene qué, garantías y reparaciones. Es un proyecto de práctica hecho en Java sin frameworks, y esta página es una copia de solo lectura de su interfaz web. No hay inicio de sesión: haz clic donde quieras. Todos los nombres y cifras son inventados, y las fechas se desplazan para que sean relativas a hoy.',
  'guide.step1': 'Entra en {link}, escribe «dell» o «remote» en el buscador, filtra por estado y pulsa el título de una columna para ordenar.',
  'guide.step1Link': 'Equipos',
  'guide.step2': 'Abre cualquier equipo para ver quién lo ha tenido, su garantía y sus reparaciones.',
  'guide.step3': 'Mira la {link}: en la aplicación real, cada cambio deja ahí su rastro.',
  'guide.step3Link': 'auditoría',
  'guide.step4': 'Pulsa «Añadir equipo» para ver el formulario real; en esta demo no se guarda. Truco: la tecla / lleva al buscador.',
  'guide.hide': 'Ocultar la guía',
  'guide.show': 'Mostrar la guía',
  'demo.readonly': 'Demo de solo lectura: aquí no se guarda nada. Arranca la aplicación Java para probarlo de verdad.',

  'nav.label': 'Principal',
  'nav.dashboard': 'Panel',
  'nav.assets': 'Equipos',
  'nav.employees': 'Empleados',
  'nav.audit': 'Auditoría',

  'type.LAPTOP': 'Portátil', 'type.DESKTOP': 'Sobremesa', 'type.MONITOR': 'Monitor', 'type.PRINTER': 'Impresora',
  'type.PHONE': 'Teléfono', 'type.NETWORK_DEVICE': 'Equipo de red', 'type.SERVER': 'Servidor', 'type.PERIPHERAL': 'Periférico',
  'status.IN_STOCK': 'En almacén', 'status.ASSIGNED': 'Asignado', 'status.IN_REPAIR': 'En reparación', 'status.RETIRED': 'Retirado',
  'action.CREATE': 'Alta', 'action.UPDATE': 'Cambio', 'action.DELETE': 'Baja', 'action.STATUS': 'Cambio de estado',
  'action.ASSIGN': 'Asignación', 'action.RETURN': 'Devolución', 'action.MAINTENANCE': 'Mantenimiento',
  'entity.Asset': 'Equipo', 'entity.Employee': 'Empleado',

  'common.all': 'Todos',
  'common.cancel': 'Cancelar',
  'common.confirm': 'Confirmar',
  'common.save': 'Guardar',
  'common.saveChanges': 'Guardar cambios',
  'common.edit': 'Editar',
  'common.delete': 'Borrar',
  'common.close': 'Cerrar',
  'common.current': 'Actual',
  'common.newestFirst': 'Lo más reciente primero',
  'common.noData': 'Todavía no hay datos.',

  'f.tag': 'Etiqueta', 'f.type': 'Tipo', 'f.brand': 'Marca', 'f.model': 'Modelo', 'f.brandModel': 'Marca / modelo',
  'f.serial': 'Número de serie', 'f.status': 'Estado', 'f.assignedTo': 'Asignado a', 'f.location': 'Ubicación',
  'f.purchased': 'Compra', 'f.warrantyEnds': 'Fin de garantía', 'f.cost': 'Coste', 'f.notes': 'Notas',
  'f.asset': 'Equipo', 'f.employee': 'Empleado', 'f.assigned': 'Entregado', 'f.returned': 'Devuelto', 'f.note': 'Nota',
  'f.date': 'Fecha', 'f.description': 'Descripción', 'f.id': 'ID', 'f.name': 'Nombre', 'f.department': 'Departamento',
  'f.email': 'Correo', 'f.assetsHeld': 'Equipos a su cargo', 'f.daysLeft': 'Días que quedan',

  'dash.title': 'Panel',
  'dash.subtitle': 'Equipos de oficina de una empresa ficticia de Madrid: {assets} equipos, {employees} personas.',
  'dash.browse': 'Ver los equipos',
  'dash.value': 'Valor del inventario',
  'dash.valueNote': 'Coste de compra, sin los equipos retirados',
  'dash.assets': 'Equipos',
  'dash.assetsNote': '{assigned} asignados · {stock} en almacén',
  'dash.warranty': 'Garantías a punto de acabar',
  'dash.warrantyNote': 'en {days} días · {expired} ya vencidas',
  'dash.maintenance': 'Gasto en mantenimiento',
  'dash.maintenanceNote': '{repair} en reparación ahora mismo',
  'dash.byStatus': 'Dónde está el material',
  'dash.statusChart': 'Reparto de equipos por estado',
  'dash.byLocation': 'Por ubicación',
  'dash.byType': 'Por tipo',
  'dash.colCount': 'Unidades',
  'dash.colValue': 'Valor',
  'dash.warrantyTable': 'Garantías que acaban en los próximos {days} días',
  'dash.warrantyEmpty': 'No vence ninguna en este plazo.',
  'dash.activity': 'Últimos cambios',
  'dash.activityAll': 'Ver toda la auditoría',
  'dash.days': '{n} d',

  'assets.title': 'Equipos',
  'assets.import': 'Importar CSV',
  'assets.export': 'Exportar CSV',
  'assets.add': 'Añadir equipo',
  'assets.search': 'Buscar',
  'assets.searchHint': 'Etiqueta, marca, serie, persona…',
  'assets.filterLabel': 'Filtrar equipos',
  'assets.apply': 'Aplicar',
  'assets.clear': 'Limpiar',
  'assets.none': 'Ningún equipo cumple estos filtros. Prueba con una búsqueda más corta o limpia los filtros.',
  'assets.showing': 'Del {first} al {last} de {total} equipos',
  'assets.page': 'Página {page} de {pages}',
  'assets.pagination': 'Paginación',
  'assets.prev': 'Anterior',
  'assets.next': 'Siguiente',
  'assets.exported': 'CSV exportado (con los filtros actuales)',
  'assets.importTitle': 'Importar equipos desde un CSV',
  'assets.importHelp': 'Columnas obligatorias: type, brand, model, serial, location, purchaseDate, cost. Opcionales: warrantyEnd, notes. Las filas con errores se saltan y se listan abajo; las válidas se importan igualmente.',
  'assets.importFile': 'Archivo CSV',
  'assets.importDo': 'Importar',
  'assets.importChoose': 'Elige antes un archivo CSV.',
  'assets.importResult': '{imported} fila(s) importadas; {failed} con errores.',
  'assets.importLine': 'Línea {row}: {message}',
  'assets.importToast': '{n} equipo(s) importados',

  'detail.back': '← Todos los equipos',
  'detail.return': 'Devolver',
  'detail.assign': 'Asignar',
  'detail.changeStatus': 'Cambiar estado',
  'detail.logMaintenance': 'Anotar mantenimiento',
  'detail.retired': 'Este equipo está retirado. La retirada es definitiva: ya no se puede editar, asignar ni reparar.',
  'detail.history': 'Historial de asignaciones',
  'detail.neverAssigned': 'Este equipo no se ha asignado nunca.',
  'detail.maintenance': 'Mantenimiento',
  'detail.noMaintenance': 'Sin mantenimientos anotados.',
  'detail.deleteTitle': '¿Borrar {tag}?',
  'detail.deleteText': 'El equipo se elimina para siempre. Solo se puede si no tiene asignaciones ni mantenimientos; si los tiene, retíralo.',
  'detail.deleted': '{tag} borrado',

  'emp.title': 'Empleados',
  'emp.add': 'Añadir empleado',
  'emp.none': 'Todavía no hay empleados.',
  'emp.count': '{n} empleados',
  'emp.back': '← Todos los empleados',
  'emp.current': 'Equipos a su cargo ahora',
  'emp.nothing': 'Ahora mismo no tiene nada asignado.',
  'emp.history': 'Historial de asignaciones',
  'emp.noHistory': 'Todavía sin asignaciones.',
  'emp.deleteTitle': '¿Borrar a {name}?',
  'emp.deleteText': 'Solo se puede si esta persona no ha tenido nunca un equipo asignado.',
  'emp.deleted': 'Empleado borrado',

  'audit.title': 'Auditoría',
  'audit.none': 'Todavía no hay nada anotado.',
  'audit.caption': 'Últimos {n} cambios, el más reciente primero. El detalle se guarda en inglés, tal como lo escribe la API.',
  'audit.when': 'Cuándo', 'audit.action': 'Acción', 'audit.entity': 'Elemento', 'audit.details': 'Detalle',

  'form.addAsset': 'Añadir equipo',
  'form.editAsset': 'Editar {tag}',
  'form.createAsset': 'Crear equipo',
  'form.serialHint': 'No se puede repetir (no distingue mayúsculas).',
  'form.purchaseDate': 'Fecha de compra',
  'form.warrantyHint': 'Opcional. No puede ser anterior a la compra.',
  'form.cost': 'Coste (EUR)',
  'form.costHint': 'Hasta 2 decimales, con punto: 1299.90',
  'form.updated': '{tag} actualizado',
  'form.created': '{tag} creado',
  'form.assignTitle': 'Asignar {tag}',
  'form.chooseEmployee': 'Elige a una persona…',
  'form.assignedOn': 'Fecha de entrega',
  'form.assigned': '{tag} asignado',
  'form.returnTitle': 'Devolver {tag}',
  'form.returnIntro': 'Ahora lo tiene {name}.',
  'form.anEmployee': 'un empleado',
  'form.returnedOn': 'Fecha de devolución',
  'form.statusAfter': 'Estado tras la devolución',
  'form.retiredFinal': 'Retirado (definitivo)',
  'form.recordReturn': 'Anotar devolución',
  'form.returned': '{tag} devuelto',
  'form.statusTitle': 'Cambiar el estado de {tag}',
  'form.statusIntro': 'Retirar un equipo es definitivo. Para marcarlo como asignado, usa «Asignar».',
  'form.newStatus': 'Nuevo estado',
  'form.statusChanged': 'Estado de {tag} cambiado',
  'form.maintTitle': 'Anotar mantenimiento de {tag}',
  'form.whatDone': 'Qué se ha hecho',
  'form.maintCostHint': 'Pon 0 si no ha costado nada.',
  'form.addRecord': 'Añadir',
  'form.maintAdded': 'Mantenimiento anotado',
  'form.addEmployee': 'Añadir empleado',
  'form.editEmployee': 'Editar a {name}',
  'form.fullName': 'Nombre completo',
  'form.createEmployee': 'Crear empleado',
  'form.employeeUpdated': 'Empleado actualizado',
  'form.employeeAdded': '{name} añadido',
};

const DICTS = { en, es };

function initialLang() {
  const stored = localStorage.getItem('lang');
  if (stored === 'en' || stored === 'es') return stored;
  return (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
}

let current = initialLang();

export const lang = () => current;

export function setLang(next) {
  current = next === 'es' ? 'es' : 'en';
  localStorage.setItem('lang', current);
}

/** t('assets.page', {page: 1, pages: 2}) -> "Page 1 of 2". Unknown keys fall back to English, then to the key. */
export function t(key, vars) {
  const text = DICTS[current][key] ?? en[key] ?? key;
  return vars ? text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m)) : text;
}

/** Label for a server enum value ("type", "LAPTOP"); falls back to the label the API sent. */
export function enumLabel(group, value, fallback) {
  const key = `${group}.${value}`;
  return DICTS[current][key] ?? fallback ?? value;
}

/** BCP 47 tag for Intl: Spanish from Spain, English with day-first dates and the euro in front. */
export const locale = () => (current === 'es' ? 'es-ES' : 'en-IE');

/** Seed maintenance jobs, as the API stores them in English. Anything unknown is shown as stored. */
const MAINT_ES = {
  'Replaced battery and cleaned fans': 'Cambio de batería y limpieza de ventiladores',
  'Upgraded RAM from 8 GB to 16 GB': 'Ampliación de RAM de 8 GB a 16 GB',
  'Replaced fuser unit': 'Cambio de la unidad de fusión',
  'Firmware update and configuration backup': 'Actualización de firmware y copia de la configuración',
  'Replaced failed hot-swap disk': 'Cambio de un disco hot-swap averiado',
  'Flickering panel sent to the supplier': 'Pantalla con parpadeo enviada al proveedor',
  'Camera not detected, testing replacement cable': 'La cámara no se detecta, se prueba un cable de repuesto',
};
const STATUS_LABELS = { 'In stock': 'IN_STOCK', Assigned: 'ASSIGNED', 'In repair': 'IN_REPAIR', Retired: 'RETIRED' };
const statusEs = (label) => (STATUS_LABELS[label] ? DICTS.es[`status.${STATUS_LABELS[label]}`] : label);

/**
 * Audit details are written by the API in English and stay so in the stored data. For display, the known
 * patterns (the ones the services produce) are translated when the interface is Spanish; anything else,
 * such as free text typed by a user, is returned unchanged.
 */
export function auditDetails(details) {
  if (current !== 'es' || !details) return details;
  let m;
  if ((m = /^Maintenance recorded: (.*) \(([^()]*)\)$/s.exec(details))) return `Mantenimiento registrado: ${MAINT_ES[m[1]] ?? m[1]} (${m[2]})`;
  if ((m = /^Status changed from (.+) to (.+)$/.exec(details))) return `Estado cambiado de ${statusEs(m[1])} a ${statusEs(m[2])}`;
  if ((m = /^Assigned to (.+)$/.exec(details))) return `Asignado a ${m[1]}`;
  if ((m = /^Returned by (.+); new status (.+)$/.exec(details))) return `Devuelto por ${m[1]}; nuevo estado: ${statusEs(m[2])}`;
  if ((m = /^Created (.+) at (.+)$/.exec(details))) return `Alta de ${m[1]} en ${m[2]}`;
  if ((m = /^Deleted (.+)$/.exec(details))) return `Baja de ${m[1]}`;
  if ((m = /^Updated (.+)$/.exec(details))) return `Actualizado ${m[1]}`;
  if (details === 'Saved without changes') return 'Guardado sin cambios';
  return details;
}
