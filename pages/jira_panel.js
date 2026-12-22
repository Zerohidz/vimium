const jiraBrowseUrl = "https://jira.bilgem.gov.tr/browse/";
const mgmPrefixKey = "jiraIssuePrefix:MGM";
const numberPattern = /^[1-9][0-9]*$/;
const suffixPattern = /^[0-9]{1,3}$/;

export class JiraPanel {
  constructor(form, { dismiss, navigate }) {
    this.form = form;
    form.innerHTML = `
      <header>
        <h1 id="jira-title"></h1>
        <button type="button" class="jira-close" aria-label="Kapat">×</button>
      </header>
      <label for="jira-number"></label>
      <input id="jira-number" type="text" inputmode="numeric" autocomplete="off" spellcheck="false"
        aria-describedby="jira-status">
      <p id="jira-status" role="status"></p>
      <footer>
        <button type="submit"></button>
        <button class="jira-edit-prefix" type="button" aria-keyshortcuts="Alt+P">
          Öneki değiştir · Alt+P
        </button>
      </footer>
    `;
    this.input = form.querySelector("input");
    this.title = form.querySelector("h1");
    this.label = form.querySelector("label");
    this.submitButton = form.querySelector("button[type=submit]");
    this.prefixButton = form.querySelector(".jira-edit-prefix");
    this.status = form.querySelector("[role=status]");

    form.querySelector(".jira-close").addEventListener("click", dismiss);
    this.prefixButton.addEventListener("click", () => this.editPrefix());
    this.input.addEventListener("input", () => this.updateStatus());
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const session = this.session;
      if (!session?.ready || session.busy) {
        return;
      }

      const value = this.input.value.trim();
      if (!session.editingPrefix) {
        const issueKey = this.issueKey(value);
        if (issueKey) {
          session.busy = true;
          navigate(jiraBrowseUrl + issueKey);
        } else {
          this.updateStatus();
        }
        return;
      }

      if (!numberPattern.test(value)) {
        this.status.textContent = "Önek sıfırla başlamayan bir sayı olmalı.";
        return;
      }

      session.busy = true;
      try {
        await chrome.storage.local.set({ [mgmPrefixKey]: value });
        if (this.session === session) {
          session.prefix = value;
          session.editingPrefix = false;
          this.input.value = session.suffix;
          this.render();
          this.focus();
        }
      } catch {
        if (this.session === session) {
          this.status.textContent = "Önek kaydedilemedi. Tekrar dene.";
        }
      } finally {
        session.busy = false;
      }
    });

    form.addEventListener("keydown", (event) => {
      if (event.isComposing) {
        return;
      }
      if (KeyboardUtils.isEscape(event)) {
        DomUtils.suppressEvent(event);
      } else if (
        this.session?.project === "MGM" && event.altKey && !event.ctrlKey && !event.metaKey &&
        (event.code === "KeyP" || event.key.toLowerCase() === "p")
      ) {
        DomUtils.suppressEvent(event);
        this.editPrefix();
      }
    });
    // Hide on keyup so the page cannot receive the tail of the Escape keypress.
    form.addEventListener("keyup", (event) => {
      if (KeyboardUtils.isEscape(event)) {
        DomUtils.suppressEvent(event);
        dismiss();
      }
    });
  }

  get active() {
    return this.session != null;
  }

  async show(project, typedText = "") {
    if (project !== "MGM" && project !== "MOS") {
      return;
    }
    const session = {
      project,
      prefix: "",
      suffix: "",
      ready: project === "MOS",
      editingPrefix: false,
      busy: false,
    };
    this.session = session;
    this.title.textContent = `${project} issue aç`;
    this.form.hidden = false;
    this.input.value = typedText;
    this.render();
    this.focus();
    if (session.ready) {
      return;
    }

    let value;
    try {
      value = (await chrome.storage.local.get(mgmPrefixKey))[mgmPrefixKey];
    } catch {
      if (this.session === session) {
        this.status.textContent = "Önek okunamadı. Paneli yeniden aç.";
      }
      return;
    }
    if (this.session !== session) {
      return;
    }
    session.prefix = typeof value === "string" && numberPattern.test(value) ? value : "66";
    session.ready = true;
    this.render();
  }

  reset() {
    this.session = null;
    this.form.hidden = true;
    this.input.value = "";
  }

  focus() {
    this.input.focus();
  }

  editPrefix() {
    const session = this.session;
    if (session?.project !== "MGM" || !session.ready || session.editingPrefix || session.busy) {
      return;
    }
    session.suffix = this.input.value;
    session.editingPrefix = true;
    this.input.value = session.prefix;
    this.render();
    this.focus();
    this.input.select();
  }

  issueKey(value) {
    if (this.session.project === "MOS") {
      const number = value.replace(/^MOS-/i, "");
      return numberPattern.test(number) ? `MOS-${number}` : null;
    }
    return suffixPattern.test(value) ? `MGM-${this.session.prefix}${value.padStart(3, "0")}` : null;
  }

  render() {
    const { editingPrefix, prefix, project, ready } = this.session;
    this.label.textContent = editingPrefix ? `${project} sayı öneki` : `${project}-${prefix}…`;
    this.submitButton.textContent = editingPrefix ? "Kaydet" : "Yeni sekmede aç";
    this.submitButton.disabled = !ready;
    this.prefixButton.hidden = project !== "MGM" || !ready || editingPrefix;
    this.updateStatus();
  }

  updateStatus() {
    const session = this.session;
    if (!session?.ready) {
      this.status.textContent = "Önek yükleniyor…";
    } else if (session.editingPrefix) {
      this.status.textContent = "Sabit kalan rakamları gir, örneğin 67.";
    } else {
      const hint = session.project === "MGM" ? "Son 1–3 rakamı gir." : "MOS issue numarasını gir.";
      this.status.textContent = this.issueKey(this.input.value.trim()) ?? hint;
    }
  }
}
