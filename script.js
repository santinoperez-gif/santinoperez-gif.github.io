
// CONEXIÓN CON SUPABASE

const SUPABASE_URL = "https://xmuctehcyxnxpxzmrmgq.supabase.co";

const SUPABASE_ANON_KEY =
    "sb_publishable_0b6ek5SdQTMUSrQIbueKTQ_K5Mpgcyl";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

// NAVEGACIÓN ORIGINAL

document.querySelectorAll(".menu a").forEach(enlace => {
    enlace.addEventListener("click", () => {
        console.log("Sección seleccionada:", enlace.textContent);
    });
});

console.log("FOOD4FUTURE está funcionando.");

// ELEMENTOS HTML

const botonesAcceso = document.getElementById("botonesAcceso");
const formularioAcceso = document.getElementById("formularioAcceso");
const panelUsuario = document.getElementById("panelUsuario");

const tituloFormulario = document.getElementById("tituloFormulario");
const correo = document.getElementById("correo");
const contrasena = document.getElementById("contrasena");

const enviarAcceso = document.getElementById("enviarAcceso");
const mensajeAcceso = document.getElementById("mensajeAcceso");
const mensajePropuesta = document.getElementById("mensajePropuesta");

let modoAcceso = "registro";

// MOSTRAR FORMULARIO

function mostrarFormulario(modo) {
    modoAcceso = modo;

    botonesAcceso.classList.add("auth-oculto");
    formularioAcceso.classList.remove("auth-oculto");
    panelUsuario.classList.add("auth-oculto");

    if (modo === "registro") {
        tituloFormulario.textContent = "Crear cuenta";
        enviarAcceso.textContent = "Crear cuenta";
        contrasena.autocomplete = "new-password";
    } else {
        tituloFormulario.textContent = "Iniciar sesión";
        enviarAcceso.textContent = "Iniciar sesión";
        contrasena.autocomplete = "current-password";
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

    if (!email || password.length < 8) {
        mensajeAcceso.textContent =
            "Escribe un correo válido y una contraseña de al menos 8 caracteres.";
        return;
    }

    mensajeAcceso.textContent = "Creando cuenta...";
    enviarAcceso.disabled = true;

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password
    });

    enviarAcceso.disabled = false;

    if (error) {
        mensajeAcceso.textContent = "Error: " + error.message;
        return;
    }

    if (data.session) {
        mensajeAcceso.textContent = "Cuenta creada correctamente.";
        await actualizarPantalla();
    } else {
        mensajeAcceso.textContent =
            "Cuenta creada. Revisa tu correo para confirmar el registro y después inicia sesión.";
    }
}

// INICIAR SESIÓN

async function iniciarSesion() {
    const email = correo.value.trim();
    const password = contrasena.value;

    if (!email || !password) {
        mensajeAcceso.textContent =
            "Completa tu correo y contraseña.";
        return;
    }

    mensajeAcceso.textContent = "Iniciando sesión...";
    enviarAcceso.disabled = true;

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    enviarAcceso.disabled = false;

    if (error) {
        mensajeAcceso.textContent = "Error: " + error.message;
        return;
    }

    mensajeAcceso.textContent = "Sesión iniciada correctamente.";
    await actualizarPantalla();
}

// BOTÓN PRINCIPAL DEL FORMULARIO

async function enviarFormulario() {
    if (modoAcceso === "registro") {
        await registrar();
    } else {
        await iniciarSesion();
    }
}

// GUARDAR PROPUESTA

async function guardarPropuesta() {
    const propuesta = document.getElementById("propuesta").value.trim();

    if (!propuesta) {
        mensajePropuesta.textContent =
            "Escribe una propuesta antes de guardar.";
        return;
    }

    if (propuesta.length > 200) {
        mensajePropuesta.textContent =
            "La propuesta no puede superar 200 caracteres.";
        return;
    }

    const { data: usuarioData, error: usuarioError } =
        await supabaseClient.auth.getUser();

    if (usuarioError || !usuarioData.user) {
        mensajePropuesta.textContent =
            "Debes iniciar sesión primero.";
        return;
    }

    mensajePropuesta.textContent = "Guardando propuesta...";

    const { error } = await supabaseClient
        .from("registros_t6")
        .insert({
            user_id: usuarioData.user.id,
            contenido: propuesta
        });

    if (error) {
        mensajePropuesta.textContent =
            "Error al guardar: " + error.message;
        return;
    }

    document.getElementById("propuesta").value = "";

    mensajePropuesta.textContent =
        "¡Propuesta guardada correctamente!";

    await cargarPropuestas();
}

// CARGAR PROPUESTAS DEL USUARIO ACTUAL

async function cargarPropuestas() {
    const lista = document.getElementById("listaPropuestas");

    const { data: usuarioData, error: usuarioError } =
        await supabaseClient.auth.getUser();

    if (usuarioError || !usuarioData.user) {
        lista.textContent = "Inicia sesión para consultar tus propuestas.";
        return;
    }

    const { data, error } = await supabaseClient
        .from("registros_t6")
        .select("id, contenido, created_at")
        .eq("user_id", usuarioData.user.id)
        .order("created_at", { ascending: false });

    if (error) {
        lista.textContent =
            "No se pudieron cargar las propuestas: " + error.message;
        return;
    }

    lista.innerHTML = "";

    if (!data || data.length === 0) {
        lista.textContent = "Todavía no tienes propuestas guardadas.";
        return;
    }

    data.forEach(propuesta => {
        const elemento = document.createElement("div");
        elemento.className = "auth-propuesta";
        elemento.textContent = propuesta.contenido;
        lista.appendChild(elemento);
    });
}

// ACTUALIZAR LA PANTALLA SEGÚN LA SESIÓN

async function actualizarPantalla() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Error al comprobar la sesión:", error.message);
        return;
    }

    const estadoCuenta = document.getElementById("estadoCuenta");

    if (data.session) {
        botonesAcceso.classList.add("auth-oculto");
        formularioAcceso.classList.add("auth-oculto");
        panelUsuario.classList.remove("auth-oculto");

        document.getElementById("correoUsuario").textContent =
            data.session.user.email;

        estadoCuenta.textContent = "Sesión activa.";

        await cargarPropuestas();
    } else {
        botonesAcceso.classList.remove("auth-oculto");
        formularioAcceso.classList.add("auth-oculto");
        panelUsuario.classList.add("auth-oculto");

        estadoCuenta.textContent =
            "Crea una cuenta o inicia sesión para guardar tus propuestas.";
    }
}

// CERRAR SESIÓN

async function cerrarSesion() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        mensajePropuesta.textContent =
            "No se pudo cerrar la sesión: " + error.message;
        return;
    }

    mensajeAcceso.textContent = "Sesión cerrada correctamente.";
    mensajePropuesta.textContent = "";

    await actualizarPantalla();
}

// CONECTAR BOTONES

document.getElementById("mostrarRegistro").addEventListener("click", () => {
    mostrarFormulario("registro");
});

document.getElementById("mostrarLogin").addEventListener("click", () => {
    mostrarFormulario("login");
});

document.getElementById("enviarAcceso").addEventListener("click", enviarFormulario);

document.getElementById("cancelarAcceso").addEventListener("click", cancelarFormulario);

document.getElementById("guardarPropuesta").addEventListener("click", guardarPropuesta);

document.getElementById("cerrarSesion").addEventListener("click", cerrarSesion);

// PERMITIR ENVIAR CON ENTER

contrasena.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        enviarFormulario();
    }
});

// COMPROBAR SESIÓN AL ABRIR LA PÁGINA

actualizarPantalla();

// ACTUALIZAR CUANDO CAMBIE LA SESIÓN

supabaseClient.auth.onAuthStateChange((event, session) => {
    actualizarPantalla();
});
