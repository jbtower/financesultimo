import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, CheckCircle, Circle, Home, CreditCard, Zap, DollarSign, X, AlertCircle, Calendar, Wallet, Pencil, Repeat, Layers, PieChart, FileText, Percent, Camera, Eye, TrendingUp, Sparkles, Smile, Download, Upload, Settings } from 'lucide-react';

export default function App() {
  
  // --- Inyección de estilos automática ---
  useEffect(() => {
    if (!document.getElementById('tailwind-script')) {
      const script = document.createElement('script');
      script.src = "https://cdn.tailwindcss.com";
      script.id = 'tailwind-script';
      document.head.appendChild(script);
    }
  }, []);

  // --- Configuración de Fechas ---
  const hoy = new Date();
  const anioActual = hoy.getFullYear();
  const mesActual = hoy.getMonth(); 

  const [mesSeleccionado, setMesSeleccionado] = useState(mesActual);
  const [anioSeleccionado, setAnioSeleccionado] = useState(anioActual);

  const mesesDelAnio = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const fechaEjemplo = (mes, dia) => {
    const m = String(mes + 1).padStart(2, '0');
    const d = String(dia).padStart(2, '0');
    return `${anioActual}-${m}-${d}`;
  };

  // --- MOTIVACIÓN DINÁMICA ---
  const getFraseMotivacional = (porcPagado, saldo) => {
    if (saldo < 0) return { texto: "¡Cuidado! Gastos superan ingresos 🚨", color: "bg-red-100 text-red-700" };
    if (porcPagado === 100) return { texto: "¡Mes completado! Eres libre 🎉", color: "bg-green-100 text-green-700" };
    if (porcPagado > 75) return { texto: "¡Falta poco! Último esfuerzo 💪", color: "bg-blue-100 text-blue-700" };
    return { texto: "Toma el control de tu dinero ✨", color: "bg-gray-100 text-gray-600" };
  };

  // --- ESTADO PRINCIPAL ---
  const [pagos, setPagos] = useState(() => {
    const guardados = localStorage.getItem('mis_finanzas_ios_v9_gastos'); 
    if (guardados) return JSON.parse(guardados);
    return [
      { id: 1, groupId: 'g1', concepto: 'Alquiler Depto', monto: 2500000, fecha: fechaEjemplo(mesActual, 5), categoria: 'vivienda', estado: 'pendiente' },
      { id: 3, concepto: 'Tarjeta Itaú', monto: 1500000, pagoMinimo: 150000, deudaCuotas: 4500000, lineaCredito: 10000000, interes: 85000, fecha: fechaEjemplo(mesActual, 28), categoria: 'tarjeta', estado: 'pagado', metodoPago: 'Débito', fechaPago: fechaEjemplo(mesActual, 28) },
    ];
  });

  const [ingresos, setIngresos] = useState(() => {
    const guardados = localStorage.getItem('mis_finanzas_ios_v9_ingresos');
    if (guardados) return JSON.parse(guardados);
    return [
      { id: 101, concepto: 'Salario Mensual', monto: 5000000, fecha: fechaEjemplo(mesActual, 1) },
    ];
  });

  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalPago, setModalPago] = useState(null);
  const [modalImagen, setModalImagen] = useState(null);
  const [modalMenu, setModalMenu] = useState(false); // Nuevo menú de opciones
  const [vistaCategorias, setVistaCategorias] = useState(false);

  const [tipoOperacion, setTipoOperacion] = useState('gasto');
  const [formulario, setFormulario] = useState({ 
    id: null, groupId: null, concepto: '', monto: '', fecha: '', categoria: 'otros', repetir: false, repetirMonto: true, modoEdicion: 'solo_este', pagoMinimo: '', deudaCuotas: '', lineaCredito: '', interes: '' 
  });

  const [datosPago, setDatosPago] = useState({ fechaReal: '', metodo: '', comprobante: '', imagen: null });
  const [filtro, setFiltro] = useState('todos');
  
  const fileInputRef = useRef(null);
  const backupInputRef = useRef(null); // Ref para importar backup

  // --- PERSISTENCIA ---
  useEffect(() => { localStorage.setItem('mis_finanzas_ios_v9_gastos', JSON.stringify(pagos)); }, [pagos]);
  useEffect(() => { localStorage.setItem('mis_finanzas_ios_v9_ingresos', JSON.stringify(ingresos)); }, [ingresos]);

  // --- BACKUP / RESTAURAR DATOS ---
  const exportarDatos = () => {
    const datos = { gastos: pagos, ingresos: ingresos, version: 'v9', fecha: new Date().toISOString() };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(datos));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "mis_finanzas_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    alert("¡Copia de seguridad descargada! Guárdala en un lugar seguro (Drive, iCloud, WhatsApp).");
    setModalMenu(false);
  };

  const importarDatos = (event) => {
    const fileReader = new FileReader();
    const file = event.target.files[0];
    
    if (file) {
       fileReader.readAsText(file, "UTF-8");
       fileReader.onload = (e) => {
         try {
           const datos = JSON.parse(e.target.result);
           if (datos.gastos && datos.ingresos) {
             if(confirm("Esto reemplazará los datos actuales con los de la copia de seguridad. ¿Continuar?")) {
               setPagos(datos.gastos);
               setIngresos(datos.ingresos);
               alert("¡Datos restaurados con éxito!");
             }
           } else {
             alert("El archivo no es válido.");
           }
         } catch (error) {
           alert("Error al leer el archivo. Asegúrate que sea un .json válido.");
         }
         setModalMenu(false);
       };
    }
  };

  // --- FILTRADO ---
  const filtrarPorFecha = (items) => {
    return items.filter(item => {
      const fechaP = new Date(item.fecha + 'T00:00:00');
      return fechaP.getMonth() === mesSeleccionado && fechaP.getFullYear() === anioSeleccionado;
    });
  };

  const pagosDelMes = filtrarPorFecha(pagos);
  const ingresosDelMes = filtrarPorFecha(ingresos);

  const listaVisualizar = pagosDelMes.filter(p => {
    if (filtro === 'todos') return true;
    if (filtro === 'pendientes') return p.estado === 'pendiente';
    if (filtro === 'pagados') return p.estado === 'pagado';
    return true;
  }).sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  // --- CÁLCULOS ---
  const totalGastosMes = pagosDelMes.reduce((acc, item) => acc + parseFloat(item.monto || 0), 0);
  const totalPagado = pagosDelMes.filter(p => p.estado === 'pagado').reduce((acc, item) => acc + parseFloat(item.monto || 0), 0);
  const totalPendiente = totalGastosMes - totalPagado;
  const totalIngresosMes = ingresosDelMes.reduce((acc, item) => acc + parseFloat(item.monto || 0), 0);
  const saldoDisponible = totalIngresosMes - totalPagado; 
  const saldoProyectado = totalIngresosMes - totalGastosMes;
  const porcentaje = totalGastosMes === 0 ? 0 : Math.round((totalPagado / totalGastosMes) * 100);
  const motivacion = getFraseMotivacional(porcentaje, saldoProyectado);
  const totalIntereses = pagosDelMes.filter(p => p.categoria === 'tarjeta').reduce((acc, item) => acc + parseFloat(item.interes || 0), 0);

  // --- HELPERS IMAGEN ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const MAX_WIDTH = 800;
          let width = img.width;
          let height = img.height;
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          setDatosPago(prev => ({ ...prev, imagen: canvas.toDataURL('image/jpeg', 0.6) }));
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  // --- ACCIONES FORMULARIO ---
  const abrirModalCrear = () => {
    const fechaDefault = `${anioSeleccionado}-${String(mesSeleccionado + 1).padStart(2,'0')}-05`;
    setFormulario({ id: null, groupId: null, concepto: '', monto: '', fecha: fechaDefault, categoria: 'otros', repetir: false, repetirMonto: true, modoEdicion: 'solo_este', pagoMinimo: '', deudaCuotas: '', lineaCredito: '', interes: '' });
    setTipoOperacion('gasto'); 
    setModalAbierto(true);
  };

  const abrirModalEditar = (item, tipo) => {
    setTipoOperacion(tipo);
    setFormulario({
      id: item.id, groupId: item.groupId, concepto: item.concepto, monto: item.monto, fecha: item.fecha, categoria: item.categoria || 'otros',
      repetir: false, repetirMonto: true, modoEdicion: 'solo_este',
      pagoMinimo: item.pagoMinimo || '', deudaCuotas: item.deudaCuotas || '', lineaCredito: item.lineaCredito || '', interes: item.interes || ''
    });
    setModalAbierto(true);
  };

  const guardarOperacion = () => {
    if (!formulario.concepto) return;
    const datosBase = { concepto: formulario.concepto, monto: parseFloat(formulario.monto || 0), fecha: formulario.fecha };

    if (tipoOperacion === 'ingreso') {
      if (formulario.id) setIngresos(ingresos.map(i => i.id === formulario.id ? { ...i, ...datosBase } : i));
      else setIngresos([...ingresos, { id: Date.now(), ...datosBase }]);
    } else {
      const datosGasto = { ...datosBase, categoria: formulario.categoria, pagoMinimo: parseFloat(formulario.pagoMinimo||0), deudaCuotas: parseFloat(formulario.deudaCuotas||0), lineaCredito: parseFloat(formulario.lineaCredito||0), interes: parseFloat(formulario.interes||0) };
      
      if (formulario.id) {
        if (formulario.groupId && formulario.modoEdicion === 'todos_futuros') {
          const fechaOriginal = new Date(formulario.fecha + 'T00:00:00');
          setPagos(pagos.map(p => (p.groupId === formulario.groupId && new Date(p.fecha+'T00:00:00') >= fechaOriginal) ? { ...p, ...datosGasto, fecha: p.fecha } : p));
        } else {
          setPagos(pagos.map(p => p.id === formulario.id ? { ...p, ...datosGasto } : p));
        }
      } else {
        const nuevosPagos = [];
        const fechaBase = new Date(formulario.fecha + 'T00:00:00');
        const diaBase = fechaBase.getDate();
        const mesInicio = fechaBase.getMonth();
        const mesFin = formulario.repetir ? 11 : mesInicio;
        const nuevoGroupId = formulario.repetir ? `g-${Date.now()}` : null;
        for (let m = mesInicio; m <= mesFin; m++) {
          const mesStr = String(m + 1).padStart(2, '0');
          const fechaStr = `${fechaBase.getFullYear()}-${mesStr}-${String(diaBase).padStart(2, '0')}`;
          const montoFinal = (m === mesInicio || formulario.repetirMonto) ? datosGasto.monto : 0;
          nuevosPagos.push({ id: Date.now() + m, groupId: nuevoGroupId, ...datosGasto, monto: montoFinal, fecha: fechaStr, estado: 'pendiente' });
        }
        setPagos([...pagos, ...nuevosPagos]);
      }
    }
    setModalAbierto(false);
  };

  const borrarItem = (id, tipo) => {
    if (confirm('¿Eliminar?')) {
      if (tipo === 'ingreso') setIngresos(ingresos.filter(i => i.id !== id));
      else setPagos(pagos.filter(p => p.id !== id));
    }
  };

  const iniciarPago = (pago) => {
    if (pago.estado === 'pagado') {
      setPagos(pagos.map(p => p.id === pago.id ? { ...p, estado: 'pendiente', fechaPago: null, metodoPago: null, comprobante: null, comprobanteImg: null } : p));
    } else {
      setModalPago(pago.id);
      setDatosPago({ fechaReal: new Date().toISOString().split('T')[0], metodo: '', comprobante: '', imagen: null });
    }
  };

  const confirmarPago = () => {
    setPagos(pagos.map(p => p.id === modalPago ? { ...p, estado: 'pagado', fechaPago: datosPago.fechaReal, metodoPago: datosPago.metodo || 'Efectivo', comprobante: datosPago.comprobante || null, comprobanteImg: datosPago.imagen || null } : p));
    setModalPago(null);
  };

  // --- HELPERS VISUALES ---
  const formatGs = (val) => new Intl.NumberFormat('es-PY').format(val);
  const getEstadoInfo = (pago) => {
    if (pago.estado === 'pagado') return { colorBg: 'bg-gray-50', colorBorder: 'border-gray-200', colorText: 'text-gray-400', statusText: 'Pagado' };
    const diffDays = Math.ceil((new Date(pago.fecha + 'T00:00:00') - new Date().setHours(0,0,0,0)) / (86400000)); 
    if (diffDays < 0) return { colorBg: 'bg-red-50', colorBorder: 'border-red-200', colorText: 'text-red-700', statusText: `Venció ${Math.abs(diffDays)}d` };
    if (diffDays <= 3) return { colorBg: 'bg-yellow-50', colorBorder: 'border-yellow-200', colorText: 'text-yellow-700', statusText: diffDays === 0 ? 'Vence hoy' : `Vence en ${diffDays}d` };
    return { colorBg: 'bg-green-50', colorBorder: 'border-green-200', colorText: 'text-green-700', statusText: 'En fecha' };
  };
  const getIcono = (cat) => {
    switch(cat) {
      case 'vivienda': return <Home size={18} className="text-blue-500" />;
      case 'tarjeta': return <CreditCard size={18} className="text-purple-500" />;
      case 'servicios': return <Zap size={18} className="text-yellow-500" />;
      default: return <DollarSign size={18} className="text-green-500" />;
    }
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-28 selection:bg-blue-100">
      
      {/* HEADER */}
      <div className="bg-white sticky top-0 z-20 shadow-sm border-b border-gray-100">
        <div className={`px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 animate-in slide-in-from-top-2 ${motivacion.color}`}>
           <Sparkles size={14} /> {motivacion.texto}
        </div>
        <div className="px-6 pt-4 pb-2">
          <div className="flex justify-between items-center mb-4">
             <div className="flex items-center gap-2">
               <button onClick={() => setModalMenu(true)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"><Settings size={18} className="text-gray-600"/></button>
               <input type="number" value={anioSeleccionado} onChange={(e) => setAnioSeleccionado(Number(e.target.value))} className="w-16 bg-blue-50 text-blue-700 font-bold px-1 py-1 rounded-lg text-center outline-none" />
            </div>
            <div className="text-right">
               <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Proyectado</span>
               <span className={`block font-bold ${saldoProyectado >= 0 ? 'text-green-600' : 'text-red-500'}`}>Gs. {formatGs(saldoProyectado)}</span>
            </div>
          </div>
          <div className="flex overflow-x-auto py-2 gap-2 no-scrollbar -mx-6 px-6">
            {mesesDelAnio.map((mes, index) => (
              <button key={index} onClick={() => setMesSeleccionado(index)} className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition-all ${mesSeleccionado === index ? 'bg-gray-900 text-white shadow-md scale-105' : 'bg-gray-100 text-gray-500'}`}>{mes}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* BILLETERA */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-5 text-white shadow-xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10"><Wallet size={100} /></div>
           <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-gray-400 text-xs font-bold uppercase mb-1">Disponible</p>
                <h2 className="text-3xl font-black tracking-tight">Gs. {formatGs(saldoDisponible)}</h2>
              </div>
              <button onClick={() => { setTipoOperacion('ingreso'); abrirModalCrear(); }} className="bg-white/10 hover:bg-white/20 p-2 rounded-lg backdrop-blur-sm"><Plus size={20} className="text-white" /></button>
           </div>
           <div className="mt-4 space-y-2 relative z-10">
              {ingresosDelMes.map(ing => (
                <div key={ing.id} className="flex justify-between items-center text-sm bg-white/5 p-2 rounded-lg border border-white/5">
                   <div className="flex items-center gap-2"><div className="w-1 h-6 bg-green-500 rounded-full"></div><span>{ing.concepto}</span></div>
                   <div className="flex items-center gap-2"><span className="font-bold text-green-400">+{formatGs(ing.monto)}</span><button onClick={() => borrarItem(ing.id, 'ingreso')} className="text-gray-500 hover:text-red-400"><Trash2 size={12}/></button></div>
                </div>
              ))}
              {ingresosDelMes.length === 0 && <p className="text-xs text-gray-500 italic">Sin ingresos este mes.</p>}
           </div>
        </div>

        {/* GASTOS */}
        <div>
           <div className="flex justify-between items-end mb-2">
              <h3 className="font-bold text-gray-800 flex items-center gap-2"><Layers size={18}/> Gastos</h3>
              <div className="text-xs font-medium text-gray-500">Pagado: <span className="text-blue-600 font-bold">{porcentaje}%</span></div>
           </div>
           <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden mb-4">
              <div className={`h-full rounded-full transition-all duration-500 ${porcentaje === 100 ? 'bg-green-500' : 'bg-blue-600'}`} style={{ width: `${porcentaje}%` }}></div>
           </div>
           {totalIntereses > 0 && <div className="bg-red-50 border border-red-100 p-3 rounded-xl flex justify-between items-center mb-4 text-xs"><div className="flex items-center gap-2 text-red-700 font-bold uppercase"><Percent size={14}/> Intereses</div><span className="font-bold text-red-800">Gs. {formatGs(totalIntereses)}</span></div>}
           <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar">
              {['todos', 'pendientes', 'pagados'].map(f => (<button key={f} onClick={() => setFiltro(f)} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase ${filtro === f ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-white border border-gray-200 text-gray-400'}`}>{f}</button>))}
           </div>
           <div className="space-y-3">
             {listaVisualizar.map(pago => {
               const estilo = getEstadoInfo(pago);
               const isTarjeta = pago.categoria === 'tarjeta';
               const disponible = isTarjeta ? (pago.lineaCredito || 0) - (pago.monto || 0) : 0;
               return (
                 <div key={pago.id} className={`${estilo.colorBg} p-4 rounded-xl border ${estilo.colorBorder} shadow-sm relative`}>
                    <div className="flex justify-between items-start">
                       <div className="flex items-center gap-3">
                          <button onClick={() => iniciarPago(pago)} className="pt-1">{pago.estado === 'pagado' ? <CheckCircle className="text-green-600" size={24} fill="#ecfdf5"/> : <Circle className={`${estilo.colorText} opacity-50`} size={24}/>}</button>
                          <div>
                             <h4 className={`font-bold text-gray-800 leading-tight ${pago.estado === 'pagado' ? 'line-through opacity-50' : ''}`}>{pago.concepto}</h4>
                             <div className="flex items-center gap-2 text-[10px] uppercase font-bold mt-1 opacity-70">
                                {getIcono(pago.categoria)} <span className={estilo.colorText}>{estilo.statusText}</span>
                                <span className="text-gray-400">|</span> <span>{new Date(pago.fecha).toLocaleDateString('es-PY', {day:'numeric', month:'short'})}</span>
                             </div>
                          </div>
                       </div>
                       <div className="flex flex-col gap-2">
                          <button onClick={() => abrirModalEditar(pago, 'gasto')} className="bg-white p-1.5 rounded-lg border border-gray-100 text-blue-400 shadow-sm"><Pencil size={14}/></button>
                          <button onClick={() => borrarItem(pago.id, 'gasto')} className="bg-white p-1.5 rounded-lg border border-gray-100 text-red-300 shadow-sm"><Trash2 size={14}/></button>
                       </div>
                    </div>
                    <div className={`mt-2 pl-9 ${pago.estado === 'pagado' ? 'opacity-40' : ''}`}>
                       <p className="text-xs text-gray-500 font-medium uppercase mb-0.5">{isTarjeta ? 'Total a Pagar' : 'Monto'}</p>
                       <p className="text-2xl font-black text-gray-900 tracking-tight">Gs. {formatGs(pago.monto)}</p>
                       {isTarjeta && <div className="mt-2 bg-white/60 p-2 rounded-lg border border-gray-200/50 text-[10px] space-y-1">
                            <div className="flex justify-between"><span>Disp. Aprox:</span> <span className={disponible < 0 ? 'text-red-500 font-bold' : 'text-green-600 font-bold'}>{formatGs(disponible)}</span></div>
                            <div className="flex justify-between text-gray-500"><span>Mínimo:</span> <span>{formatGs(pago.pagoMinimo || 0)}</span></div>
                            {pago.interes > 0 && <div className="flex justify-between text-red-600 font-bold"><span>Interés:</span> <span>{formatGs(pago.interes)}</span></div>}
                       </div>}
                    </div>
                    {pago.estado === 'pagado' && <div className="mt-3 ml-9 flex gap-2">
                          {pago.metodoPago && <span className="bg-white/60 px-2 py-1 rounded-md text-[10px] font-bold text-green-700 border border-green-100 flex items-center gap-1"><Wallet size={10}/> {pago.metodoPago}</span>}
                          {pago.comprobanteImg ? <button onClick={() => setModalImagen(pago.comprobanteImg)} className="bg-purple-50 px-2 py-1 rounded-md text-[10px] font-bold text-purple-700 border border-purple-100 flex items-center gap-1"><Eye size={10}/> Ver Foto</button>
                          : pago.comprobante && <span className="bg-blue-50 px-2 py-1 rounded-md text-[10px] font-bold text-blue-700 border border-blue-100 flex items-center gap-1"><FileText size={10}/> {pago.comprobante}</span>}
                    </div>}
                 </div>
               );
             })}
           </div>
        </div>
      </div>
      <button onClick={() => { setTipoOperacion('gasto'); abrirModalCrear(); }} className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white w-14 h-14 rounded-full shadow-lg shadow-blue-600/40 flex items-center justify-center transition-transform active:scale-90 z-20"><Plus size={28} /></button>

      {/* MODAL CREAR/EDITAR */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">{formulario.id ? 'Editar' : 'Nuevo'} Movimiento</h2>
              <button onClick={() => setModalAbierto(false)} className="bg-gray-100 p-1 rounded-full text-gray-500"><X size={20} /></button>
            </div>
            {!formulario.id && <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                 <button onClick={() => setTipoOperacion('gasto')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${tipoOperacion === 'gasto' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'}`}><CreditCard size={16}/> Gasto</button>
                 <button onClick={() => setTipoOperacion('ingreso')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${tipoOperacion === 'ingreso' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400'}`}><TrendingUp size={16}/> Ingreso</button>
            </div>}
            <div className="space-y-4">
              {tipoOperacion === 'gasto' && <div className="grid grid-cols-4 gap-2">
                  {[{id: 'vivienda', icon: <Home size={18}/>, label: 'Casa'}, {id: 'tarjeta', icon: <CreditCard size={18}/>, label: 'Tarjeta'}, {id: 'servicios', icon: <Zap size={18}/>, label: 'Serv.'}, {id: 'otros', icon: <DollarSign size={18}/>, label: 'Otros'}].map(cat => (
                    <button key={cat.id} onClick={() => setFormulario({...formulario, categoria: cat.id})} className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${formulario.categoria === cat.id ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-100 bg-gray-50 text-gray-400'}`}>{cat.icon} <span className="text-[10px] font-bold mt-1 uppercase">{cat.label}</span></button>
                  ))}
              </div>}
              <div><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Concepto</label><input type="text" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-100 focus:border-blue-500 outline-none font-medium" value={formulario.concepto} onChange={e => setFormulario({...formulario, concepto: e.target.value})} placeholder={tipoOperacion === 'gasto' ? "Ej. Supermercado" : "Ej. Salario"} /></div>
              {tipoOperacion === 'gasto' && formulario.categoria === 'tarjeta' ? (
                 <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="text-[10px] font-bold text-blue-700 uppercase">Pago Total</label><input type="number" className="w-full p-2 bg-white rounded-lg border border-blue-200 font-bold text-blue-900" value={formulario.monto} onChange={e => setFormulario({...formulario, monto: e.target.value})} /></div>
                      <div><label className="text-[10px] font-bold text-blue-700 uppercase">Línea Crédito</label><input type="number" className="w-full p-2 bg-white rounded-lg border border-blue-200" value={formulario.lineaCredito} onChange={e => setFormulario({...formulario, lineaCredito: e.target.value})} /></div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                       <div><label className="text-[9px] font-bold text-blue-600 uppercase">Mínimo</label><input type="number" className="w-full p-2 bg-white text-xs rounded border-blue-200" value={formulario.pagoMinimo} onChange={e => setFormulario({...formulario, pagoMinimo: e.target.value})} /></div>
                       <div><label className="text-[9px] font-bold text-blue-600 uppercase">Cuotas</label><input type="number" className="w-full p-2 bg-white text-xs rounded border-blue-200" value={formulario.deudaCuotas} onChange={e => setFormulario({...formulario, deudaCuotas: e.target.value})} /></div>
                       <div><label className="text-[9px] font-bold text-red-600 uppercase">Interés</label><input type="number" className="w-full p-2 bg-red-50 text-xs rounded border-red-200 font-bold text-red-700" value={formulario.interes} onChange={e => setFormulario({...formulario, interes: e.target.value})} /></div>
                    </div>
                    <div><label className="text-[10px] font-bold text-gray-400 uppercase">Vencimiento Tarjeta</label><input type="date" className="w-full p-2 bg-white rounded border border-gray-200" value={formulario.fecha} onChange={e => setFormulario({...formulario, fecha: e.target.value})} /></div>
                 </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                   <div><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Monto (Gs)</label><input type="number" className={`w-full p-3 bg-gray-50 rounded-xl border border-gray-100 focus:border-blue-500 outline-none font-bold text-lg ${tipoOperacion === 'ingreso' ? 'text-green-600' : 'text-gray-900'}`} value={formulario.monto} onChange={e => setFormulario({...formulario, monto: e.target.value})} /></div>
                   <div><label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Fecha</label><input type="date" className="w-full p-3 bg-gray-50 rounded-xl border border-gray-100 focus:border-blue-500 outline-none text-gray-600 font-medium" value={formulario.fecha} onChange={e => setFormulario({...formulario, fecha: e.target.value})} /></div>
                </div>
              )}
              {tipoOperacion === 'gasto' && (
                <div className="pt-2 border-t border-gray-100">
                  {!formulario.id && <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 border border-gray-100 cursor-pointer" onClick={() => setFormulario({...formulario, repetir: !formulario.repetir})}>
                        <div className={`w-5 h-5 rounded flex items-center justify-center ${formulario.repetir ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}><Repeat size={12}/></div> <span className="text-xs font-bold text-gray-600">Repetir resto del año</span>
                  </div>}
                  {formulario.id && formulario.groupId && <div className="p-2 bg-yellow-50 rounded-lg border border-yellow-100 text-xs"><p className="font-bold text-yellow-800 mb-1">Gasto recurrente</p><div className="flex gap-4"><label className="flex items-center gap-1"><input type="radio" checked={formulario.modoEdicion === 'solo_este'} onChange={() => setFormulario({...formulario, modoEdicion: 'solo_este'})} /> Solo este</label><label className="flex items-center gap-1"><input type="radio" checked={formulario.modoEdicion === 'todos_futuros'} onChange={() => setFormulario({...formulario, modoEdicion: 'todos_futuros'})} /> Este y futuros</label></div></div>}
                </div>
              )}
              <button onClick={guardarOperacion} className={`w-full font-bold py-4 rounded-xl shadow-lg active:scale-95 transition-transform text-white ${tipoOperacion === 'ingreso' ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}>{formulario.id ? 'Guardar Cambios' : tipoOperacion === 'ingreso' ? 'Registrar Ingreso' : 'Crear Gasto'}</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PAGO */}
      {modalPago && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white w-full max-w-xs rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 space-y-4">
             <div className="text-center"><div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2"><Wallet className="text-green-600" size={24} /></div><h3 className="font-bold text-gray-800">Confirmar Pago</h3></div>
             <div><label className="text-[10px] font-bold text-gray-400 uppercase">Medio</label><input type="text" placeholder="Ej. Itaú" className="w-full p-2 border rounded-lg text-center font-bold" value={datosPago.metodo} onChange={e => setDatosPago({...datosPago, metodo: e.target.value})} /></div>
             <div><label className="text-[10px] font-bold text-gray-400 uppercase">Comprobante (Foto)</label><input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleFileChange} /><div onClick={() => fileInputRef.current.click()} className="w-full p-3 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-50">{datosPago.imagen ? <div className="relative h-20"><img src={datosPago.imagen} className="h-full object-contain rounded"/></div> : <Camera size={20}/>}</div></div>
             <div className="flex gap-2"><button onClick={() => setModalPago(null)} className="flex-1 py-2 text-gray-500 font-bold bg-gray-100 rounded-lg">Cancelar</button><button onClick={confirmarPago} className="flex-1 py-2 text-white font-bold bg-green-600 rounded-lg">¡Pagar!</button></div>
          </div>
        </div>
      )}

      {/* MODAL MENÚ SETTINGS (BACKUP) */}
      {modalMenu && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setModalMenu(false)}>
           <div className="bg-white w-full sm:max-w-xs rounded-t-2xl sm:rounded-2xl p-6 animate-in slide-in-from-bottom-10" onClick={e => e.stopPropagation()}>
              <h3 className="font-bold text-xl mb-4 text-gray-800">Configuración</h3>
              <div className="space-y-3">
                 <button onClick={exportarDatos} className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors border border-gray-100">
                    <div className="bg-blue-100 p-2 rounded-full text-blue-600"><Download size={20}/></div>
                    <div className="text-left">
                       <p className="font-bold text-gray-800">Guardar Copia</p>
                       <p className="text-xs text-gray-500">Descargar archivo de respaldo</p>
                    </div>
                 </button>

                 <div className="relative">
                    <input type="file" ref={backupInputRef} onChange={importarDatos} className="hidden" accept=".json" />
                    <button onClick={() => backupInputRef.current.click()} className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-green-50 transition-colors border border-gray-100">
                      <div className="bg-green-100 p-2 rounded-full text-green-600"><Upload size={20}/></div>
                      <div className="text-left">
                        <p className="font-bold text-gray-800">Restaurar</p>
                        <p className="text-xs text-gray-500">Cargar archivo de respaldo</p>
                      </div>
                    </button>
                 </div>
              </div>
              <button onClick={() => setModalMenu(false)} className="mt-6 w-full py-3 font-bold text-gray-500">Cerrar</button>
           </div>
        </div>
      )}

      {/* MODAL IMAGEN */}
      {modalImagen && (
        <div className="fixed inset-0 bg-black/90 z-[70] flex items-center justify-center p-4" onClick={() => setModalImagen(null)}>
          <button className="absolute top-4 right-4 text-white"><X size={32}/></button>
          <img src={modalImagen} className="max-w-full max-h-screen rounded-lg" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
