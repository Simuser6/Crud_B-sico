function log(msg, isError = false) {
    const el = document.getElementById("log");
    el.textContent =
        (isError ? "[ERRO] " : "[OK] ") + msg + "\n" + el.textContent;
}

async function api(url, options = {}) {
    try {
        const res = await fetch(url, {
            headers: { "Content-Type": "application/json" },
            ...options,
        });
        const isJson = (res.headers.get("content-type") || "").includes("application/json");
        const data = isJson ? await res.json() : await res.text();
        if (!res.ok) {
            const errMsg = data && data.error ? data.error : res.status + " " + res.statusText;
            throw new Error(errMsg);
        }
        return data;
    } catch (e) {
        log(e.message, true);
        throw e;
    }
}

// Mães
async function listarMaes() {
    const tbody = document.getElementById("tabela-maes");
    tbody.innerHTML = "";
    document.getElementById("maes-total").textContent = "";
    try {
        const maes = await api("/api/maes");
        const listaMaes = Array.isArray(maes) ? maes : maes.maes || [];
        listaMaes.forEach((m) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `<td>${m.id_mae||""}</td><td>${m.nome_mae||""}</td><td><button onclick="preencherMaeFilhos(${m.id_mae})">Ver Filhos</button><button onclick="preencherMaeDel(${m.id_mae})">Del</button></td>`;
            tbody.appendChild(tr);
        });
        document.getElementById("maes-total").textContent = listaMaes.length + " mãe(s) encontrada(s).";
        log("Mães carregadas: " + listaMaes.length);
    } catch (e) {
        log("Erro ao listar mães: " + e.message, true);
    }
}

function preencherMaeFilhos(idMae) {
    const campo = document.getElementById("id-mae-filhos");
    campo.value = idMae;
    listarFilhos();
}

function preencherMaeDel(idMae) {
    document.getElementById("id-mae-del").value = idMae;
}

async function criarMae() {
    const nome = document.getElementById("nome-mae").value.trim();
    if (!nome) {
        document.getElementById("ret-mae").textContent = "Informe o nome.";
        return;
    }
    const ret = await api("/api/maes", {
        method: "POST",
        body: JSON.stringify({ nome_mae: nome }),
    });
    document.getElementById("ret-mae").textContent =
        "Criada: ID " + ret.id_mae + " (" + ret.nome_mae + ")";
    document.getElementById("nome-mae").value = "";
    await listarMaes();
}

async function deletarMae() {
    const id = parseInt(document.getElementById("id-mae-del").value, 10);
    if (!id) {
        document.getElementById("ret-mae-del").textContent = "Informe um ID válido.";
        return;
    }
    if (!confirm("Excluir mãe " + id + " e seus filhos?")) return;
    const ret = await api("/api/maes/" + id, { method: "DELETE" });
    document.getElementById("ret-mae-del").textContent = ret.message || "Mãe excluída.";
    document.getElementById("id-mae-del").value = "";

    await listarMaes();

    const idMaeFilhos = parseInt(document.getElementById("id-mae-filhos").value, 10);
    if (idMaeFilhos === id) {
        document.getElementById("tabela-filhos").innerHTML = "";
        document.getElementById("filhos-total").textContent = "";
    }
}

// Filhos
async function listarFilhos() {
    const idMae = parseInt(document.getElementById("id-mae-filhos").value, 10);
    if (!idMae) {
        document.getElementById("filhos-total").textContent = "Informe um ID de mãe válido.";
        return;
    }
    const tbody = document.getElementById("tabela-filhos");
    tbody.innerHTML = "";
    const filhos = await api("/api/maes/" + idMae + "/filhos");
    filhos.forEach((f) => {
        const tr = document.createElement("tr");
        tr.innerHTML =
            "<td>" + f.id_filho + "</td>" +
            "<td>" + f.nome_filho + "</td>" +
            "<td>" + f.id_mae + "</td>" +
            '<td><button onclick="preencherFilhoDel(' + f.id_filho + ')">Del</button></td>';
        tbody.appendChild(tr);
    });
    document.getElementById("filhos-total").textContent =
        filhos.length + " filho(s) encontrado(s).";
    log("Filhos carregados para mãe " + idMae + ": " + filhos.length);
}

function preencherFilhoDel(idFilho) {
    document.getElementById("id-filho-del").value = idFilho;
}

async function criarFilho() {
    const idMae = parseInt(document.getElementById("id-mae-filho-create").value, 10);
    const nome = document.getElementById("nome-filho").value.trim();
    if (!idMae || !nome) {
        document.getElementById("ret-filho").textContent = "Informe ID da mãe e nome do filho.";
        return;
    }
    const ret = await api("/api/filhos", {
        method: "POST",
        body: JSON.stringify({ id_mae: idMae, nome_filho: nome }),
    });
    document.getElementById("ret-filho").textContent =
        "Criado: ID " + ret.id_filho + " (" + ret.nome_filho + ")";
    document.getElementById("id-mae-filho-create").value = "";
    document.getElementById("nome-filho").value = "";

    const idMaeFilhos = parseInt(document.getElementById("id-mae-filhos").value, 10);
    if (idMaeFilhos === ret.id_mae) {
        await listarFilhos();
    }
}

async function deletarFilho() {
    const id = parseInt(document.getElementById("id-filho-del").value, 10);
    if (!id) {
        document.getElementById("ret-filho-del").textContent = "Informe um ID de filho válido.";
        return;
    }
    if (!confirm("Excluir filho " + id + "?")) return;
    const ret = await api("/api/filhos/" + id, { method: "DELETE" });
    document.getElementById("ret-filho-del").textContent = ret.message || "Filho excluído.";
    document.getElementById("id-filho-del").value = "";

    const idMaeFilhos = parseInt(document.getElementById("id-mae-filhos").value, 10);
    if (idMaeFilhos) await listarFilhos();
}

// Carrega mães ao abrir a página
listarMaes().catch(() => {});
