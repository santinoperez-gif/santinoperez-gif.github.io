
// NAVEGACIÓN DE FOOD4FUTURE

document.querySelectorAll(".menu a").forEach(enlace => {
    enlace.addEventListener("click", () => {
        console.log("Sección seleccionada:", enlace.textContent);
    });
});

console.log("FOOD4FUTURE está funcionando.");

// CONEXIÓN CON SUPABASE

const SUPABASE_URL = "https://xmuctehcyxnxpxzmrmgq.supabase.co";

const SUPABASE_ANON_KEY =
    "sb_publishable_0b6ek5SdQTMUSrQIbueKTQ_K5Mpgcyl";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

// ELEMENTOS DE LA PÁGINA

const botonesAcceso = document.getElementById("botonesAcceso");
const formularioAcceso = document.getElementById("formularioAcceso");
const panelUsuario = document.getElementById("panelUsuario");

const tituloFormulario = document.getElementById("tituloFormulario");
const enviarAcceso = document.getElementById("enviarAcceso");

const correo = document.getElementById("correo");
const contrasena = document.getElementById("contrasena");

const mensajeAcceso = document.getElementById("mensajeAcceso");
const mensajePropuesta = document.getElementById("mensajePropuesta");

const estadoCuenta = document.getElementById("estadoCuenta");
const correoUsuario = document.getElementById("correoUsuario");

const propuesta = document.getElementById("propuesta");
const listaPropuestas = document.getElementById("listaPropuestas");

let modoAcceso = "login";

// LEER DATO QUE LLEGA DESDE LA URL

const parametros = new URLSearchParams(window.location.search);
const datoInicial = parametros.get("dato");

if (datoInicial) {
    propuesta.value = datoInicial;
}

// MOSTRAR FORMULARIO

function mostrarFormulario(modo) {
    modoAcceso = modo;

    formularioAcceso.classList.remove("auth-oculto");
    panelUsuario.classList.add("auth-oculto");
    botonesAcceso.classList.add("auth-oculto");

    if (modo === "registro") {
        tituloFormulario.textContent = "Crear cuenta";
        enviarAcceso.textContent = "Registrarme";
    } else {
        tituloFormulario.textContent = "Iniciar sesión";
        enviarAcceso.textContent = "Iniciar sesión";
    }

    mensajeAcceso.textContent = "";
}

// CANCELAR FORMULARIO

function cancelarFormulario() {
    formularioAcceso.classList.add("auth-oculto");
    botonesAcceso.classList.remove("auth-oculto");
    mensajeAcceso.textContent = "";
}

// REGISTRAR USUARIO

async function registrar() {
    const email = correo.value.trim();
    const password = contrasena.value;

    if (!email || password.length < 6) {
        mensajeAcceso.textContent =
            "Escribe un correo válido y una contraseña de al menos 6 caracteres.";
        return;
    }

    enviarAcceso.disabled = true;
    mensajeAcceso.textContent = "Creando cuenta...";

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password
    });

    enviarAcceso.disabled = false;

    if (error) {
        mensajeAcceso.textContent = error.message;
        return;
    }

    if (data.session) {
        mensajeAcceso.textContent = "Cuenta creada correctamente.";
        await actualizarPantalla();
    } else {
        mensajeAcceso.textContent =
            "Cuenta creada. Revisa tu correo para confirmar el registro. Después podrás iniciar sesión.";
    }
}

// INICIAR SESIÓN

async function iniciarSesion() {
    const email = correo.value.trim();
    const password = contrasena.value;

    if (!email || !password) {
        mensajeAcceso.textContent =
            "Completa tu correo electrónico y contraseña.";
        return;
    }

    enviarAcceso.disabled = true;
    mensajeAcceso.textContent = "Iniciando sesión...";

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    enviarAcceso.disabled = false;

    if (error) {
        mensajeAcceso.textContent = error.message;
        return;
    }

    mensajeAcceso.textContent = "Sesión iniciada correctamente.";
    await actualizarPantalla();
}

// BOTÓN PRINCIPAL DEL FORMULARIO

enviarAcceso.addEventListener("click", () => {
    if (modoAcceso === "registro") {
        registrar();
    } else {
        iniciarSesion();
    }
});

// GUARDAR PROPUESTA

async function guardarPropuesta() {
    const contenido = propuesta.value.trim();

    if (!contenido) {
        mensajePropuesta.textContent =
            "Escribe una propuesta antes de guardarla.";
        return;
    }

    if (contenido.length > 200) {
        mensajePropuesta.textContent =
            "La propuesta no puede superar los 200 caracteres.";
        return;
    }

    mensajePropuesta.textContent = "Guardando propuesta...";

    const { data: usuarioData, error: usuarioError } =
        await supabaseClient.auth.getUser();

    if (usuarioError || !usuarioData.user) {
        mensajePropuesta.textContent =
            "Debes iniciar sesión para guardar una propuesta.";
        return;
    }

    const { error } = await supabaseClient
        .from("registros_t6")
        .insert({
            user_id: usuarioData.user.id,
            contenido: contenido
        });

    if (error) {
        mensajePropuesta.textContent =
            "No se pudo guardar: " + error.message;
        return;
    }

    mensajePropuesta.textContent =
        "¡Tu propuesta se guardó correctamente!";

    propuesta.value = "";

    await cargarPropuestas();
}

// CARGAR PROPUESTAS DEL USUARIO

async function cargarPropuestas() {
    const { data: usuarioData, error: usuarioError } =
        await supabaseClient.auth.getUser();

    if (usuarioError || !usuarioData.user) {
        return;
    }

    const { data, error } = await supabaseClient
        .from("registros_t6")
        .select("id, contenido, created_at")
        .eq("user_id", usuarioData.user.id)
        .order("created_at", { ascending: false });

    if (error) {
        listaPropuestas.textContent =
            "No se pudieron cargar tus propuestas.";
        return;
    }

    listaPropuestas.innerHTML = "";

    if (!data || data.length === 0) {
        listaPropuestas.textContent =
            "Todavía no tienes propuestas guardadas.";
        return;
    }

    data.forEach(item => {
        const elemento = document.createElement("div");
        elemento.className = "propuesta-guardada";
        elemento.textContent = item.contenido;

        listaPropuestas.appendChild(elemento);
    });
}

// ACTUALIZAR LA PANTALLA SEGÚN LA SESIÓN

async function actualizarPantalla() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        estadoCuenta.textContent =
            "No se pudo comprobar la sesión.";
        return;
    }

    if (data.session) {
        botonesAcceso.classList.add("auth-oculto");
        formularioAcceso.classList.add("auth-oculto");
        panelUsuario.classList.remove("auth-oculto");

        correoUsuario.textContent =
            "Sesión iniciada como: " + data.session.user.email;

        estadoCuenta.textContent = "Tu cuenta está activa.";

        await cargarPropuestas();

    } else {
        botonesAcceso.classList.remove("auth-oculto");
        formularioAcceso.classList.add("auth-oculto");
        panelUsuario.classList.add("auth-oculto");

        estadoCuenta.textContent =
            "Crea una cuenta o inicia sesión para comenzar.";
    }
}

// CERRAR SESIÓN

async function cerrarSesion() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        mensajePropuesta.textContent =
            "No se pudo cerrar sesión: " + error.message;
        return;
    }

    mensajePropuesta.textContent = "";
    correo.value = "";
    contrasena.value = "";

    await actualizarPantalla();
}

// CONECTAR BOTONES

document.getElementById("mostrarRegistro").addEventListener("click", () => {
    mostrarFormulario("registro");
});

document.getElementById("mostrarLogin").addEventListener("click", () => {
    mostrarFormulario("login");
});

document.getElementById("cancelarAcceso").addEventListener("click", () => {
    cancelarFormulario();
});

document.getElementById("guardarPropuesta").addEventListener("click", () => {
    guardarPropuesta();
});

document.getElementById("cerrarSesion").addEventListener("click", () => {
    cerrarSesion();
});

// COMPROBAR SESIÓN AL CARGAR LA PÁGINA

actualizarPantalla();

supabaseClient.auth.onAuthStateChange(() => {
    actualizarPantalla();
});
