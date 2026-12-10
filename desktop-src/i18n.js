// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT
/**
 * Git Gui locale bundles — registered via `ctx.i18n.register(LOCALES)` and
 * read with `usePluginI18n('git-gui')` in components / `ctx.i18n.t` in
 * handlers.
 *
 * Bundles must be NESTED message objects, never flat dotted keys: Hermes
 * Desktop resolves a key with `key.split('.').reduce(...)` and does not
 * unflatten plugin bundles, so `t('state.notRepo.title')` has to find
 * `LOCALES.en.state.notRepo.title`. No key segment may itself contain a '.'.
 *
 * Every locale covers every key the plugin uses; functions take positional
 * args (`t('commitCount', n)`).
 */

// Hoisted: constructing an Intl.PluralRules is expensive, so build one per
// locale once instead of on every `drawer.filesChanged` call.
const PLURAL_RU = new Intl.PluralRules('ru')
const PLURAL_AR = new Intl.PluralRules('ar')

export const LOCALES = {
  en: {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: 'Remote branches'
    },

    col: {
      refs: 'BRANCH / TAG',
      graph: 'GRAPH',
      message: 'COMMIT MESSAGE'
    },
    drawer: {
      title: 'Commit',
      close: 'Close',
      copySha: 'Copy commit hash',
      copied: 'Copied',
      author: 'Author',
      committer: 'Committer',
      parents: 'Parents',
      noSelection: 'Select a commit to see its details',
      filesChanged: n => `${n} file${n === 1 ? '' : 's'} changed`,
      pathView: 'Path',
      treeView: 'Tree',
      back: 'Back',
      binary: 'Binary file — no diff to show',
      truncated: 'Diff truncated at 256 KB',
      compareTo: 'Compare to',
      parentLabel: n => `Parent ${n}`,
      noChangesForParent: 'No changes against this parent'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui: Open',
      refresh: 'Git Gui: Refresh'
    },
    refresh: 'Refresh',
    openFullView: 'Open full view',
    commitCount: n => `${n} commit${n === 1 ? '' : 's'}`,
    sync: {
      ahead: n => `${n} local commit${n === 1 ? '' : 's'} not pushed`,
      behind: n => `${n} remote commit${n === 1 ? '' : 's'} not pulled`
    },
    detached: 'detached HEAD',
    emptyRepo: 'no commits yet',
    state: {
      loading: 'Loading…',
      noCwd: {
        title: 'No working directory',
        desc: 'Git Gui follows the active session. Start or focus a session with a working directory to see its commit graph.'
      },
      notRepo: {
        title: 'Not a git repository',
        desc: 'The session working directory is not inside a git repository.'
      },
      gitMissing: {
        title: 'git is not installed',
        desc: 'Git Gui needs the git executable on the backend PATH.'
      },
      backendOff: {
        title: 'Backend is disabled',
        desc: 'The Git Gui backend (Python plugin) is off. Enable it to load the commit graph.',
        action: 'Enable backend'
      },
      error: {
        title: 'Could not load repository'
      },
      retry: 'Retry'
    }
  },
  es: {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: 'Ramas remotas'
    },

    col: {
      refs: 'RAMA / ETIQUETA',
      graph: 'GRAFO',
      message: 'MENSAJE DEL COMMIT'
    },
    drawer: {
      title: 'Commit',
      close: 'Cerrar',
      copySha: 'Copiar hash del commit',
      copied: 'Copiado',
      author: 'Autor',
      committer: 'Committer',
      parents: 'Padres',
      noSelection: 'Selecciona un commit para ver sus detalles',
      filesChanged: n => `${n} archivo${n === 1 ? '' : 's'} modificado${n === 1 ? '' : 's'}`,
      pathView: 'Ruta',
      treeView: 'Árbol',
      back: 'Volver',
      binary: 'Archivo binario — sin diff que mostrar',
      truncated: 'Diff truncado a 256 KB',
      compareTo: 'Comparar con',
      parentLabel: n => `Padre ${n}`,
      noChangesForParent: 'Sin cambios respecto a este padre'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui: Abrir',
      refresh: 'Git Gui: Actualizar'
    },
    refresh: 'Actualizar',
    openFullView: 'Abrir vista completa',
    commitCount: n => `${n} commit${n === 1 ? '' : 's'}`,
    sync: {
      ahead: n => `${n} commit${n === 1 ? '' : 's'} local${n === 1 ? '' : 'es'} sin sincronizar`,
      behind: n => `${n} commit${n === 1 ? '' : 's'} remoto${n === 1 ? '' : 's'} sin descargar`
    },
    detached: 'HEAD separado',
    emptyRepo: 'sin commits todavía',
    state: {
      loading: 'Cargando…',
      noCwd: {
        title: 'Sin directorio de trabajo',
        desc: 'Git Gui sigue a la sesión activa. Inicia o enfoca una sesión con directorio de trabajo para ver su grafo de commits.'
      },
      notRepo: {
        title: 'No es un repositorio git',
        desc: 'El directorio de trabajo de la sesión no está dentro de un repositorio git.'
      },
      gitMissing: {
        title: 'git no está instalado',
        desc: 'Git Gui necesita el ejecutable git en el PATH del backend.'
      },
      backendOff: {
        title: 'El backend está desactivado',
        desc: 'El backend de Git Gui (plugin de Python) está desactivado. Actívalo para cargar el grafo de commits.',
        action: 'Activar backend'
      },
      error: {
        title: 'No se pudo cargar el repositorio'
      },
      retry: 'Reintentar'
    }
  },
  fr: {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: 'Branches distantes'
    },

    col: {
      refs: 'BRANCHE / ÉTIQUETTE',
      graph: 'GRAPHE',
      message: 'MESSAGE DU COMMIT'
    },
    drawer: {
      title: 'Commit',
      close: 'Fermer',
      copySha: 'Copier le hash du commit',
      copied: 'Copié',
      author: 'Auteur',
      committer: 'Committer',
      parents: 'Parents',
      noSelection: 'Sélectionnez un commit pour voir ses détails',
      filesChanged: n => `${n} fichier${n === 1 ? '' : 's'} modifié${n === 1 ? '' : 's'}`,
      pathView: 'Chemin',
      treeView: 'Arbre',
      back: 'Retour',
      binary: 'Fichier binaire — pas de diff à afficher',
      truncated: 'Diff tronqué à 256 Ko',
      compareTo: 'Comparer à',
      parentLabel: n => `Parent ${n}`,
      noChangesForParent: 'Aucune modification par rapport à ce parent'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui : Ouvrir',
      refresh: 'Git Gui : Actualiser'
    },
    refresh: 'Actualiser',
    openFullView: 'Ouvrir la vue complète',
    commitCount: n => `${n} commit${n === 1 ? '' : 's'}`,
    sync: {
      ahead: n => `${n} commit${n === 1 ? '' : 's'} ${n === 1 ? 'local' : 'locaux'} non poussé${n === 1 ? '' : 's'}`,
      behind: n => `${n} commit${n === 1 ? '' : 's'} distant${n === 1 ? '' : 's'} non récupéré${n === 1 ? '' : 's'}`
    },
    detached: 'HEAD détachée',
    emptyRepo: 'aucun commit',
    state: {
      loading: 'Chargement…',
      noCwd: {
        title: 'Aucun répertoire de travail',
        desc: 'Git Gui suit la session active. Démarrez ou sélectionnez une session avec un répertoire de travail pour voir son graphe de commits.'
      },
      notRepo: {
        title: 'Pas un dépôt git',
        desc: 'Le répertoire de travail de la session n’est pas dans un dépôt git.'
      },
      gitMissing: {
        title: 'git n’est pas installé',
        desc: 'Git Gui a besoin de l’exécutable git dans le PATH du backend.'
      },
      backendOff: {
        title: 'Le backend est désactivé',
        desc: 'Le backend de Git Gui (plugin Python) est désactivé. Activez-le pour charger le graphe de commits.',
        action: 'Activer le backend'
      },
      error: {
        title: 'Impossible de charger le dépôt'
      },
      retry: 'Réessayer'
    }
  },
  de: {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: 'Remote-Branches'
    },

    col: {
      refs: 'BRANCH / TAG',
      graph: 'GRAPH',
      message: 'COMMIT-NACHRICHT'
    },
    drawer: {
      title: 'Commit',
      close: 'Schließen',
      copySha: 'Commit-Hash kopieren',
      copied: 'Kopiert',
      author: 'Autor',
      committer: 'Committer',
      parents: 'Eltern',
      noSelection: 'Wähle einen Commit, um Details zu sehen',
      filesChanged: n => `${n} geänderte Datei${n === 1 ? '' : 'en'}`,
      pathView: 'Pfad',
      treeView: 'Baum',
      back: 'Zurück',
      binary: 'Binärdatei — kein Diff verfügbar',
      truncated: 'Diff auf 256 KB gekürzt',
      compareTo: 'Vergleichen mit',
      parentLabel: n => `Elternteil ${n}`,
      noChangesForParent: 'Keine Änderungen gegenüber diesem Elternteil'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui: Öffnen',
      refresh: 'Git Gui: Aktualisieren'
    },
    refresh: 'Aktualisieren',
    openFullView: 'Vollansicht öffnen',
    commitCount: n => `${n} Commit${n === 1 ? '' : 's'}`,
    sync: {
      ahead: n => `${n} lokale${n === 1 ? 'r' : ''} Commit${n === 1 ? '' : 's'} nicht gepusht`,
      behind: n => `${n} Remote-Commit${n === 1 ? '' : 's'} nicht abgerufen`
    },
    detached: 'losgelöster HEAD',
    emptyRepo: 'noch keine Commits',
    state: {
      loading: 'Laden…',
      noCwd: {
        title: 'Kein Arbeitsverzeichnis',
        desc: 'Git Gui folgt der aktiven Sitzung. Starte oder fokussiere eine Sitzung mit Arbeitsverzeichnis, um den Commit-Graphen zu sehen.'
      },
      notRepo: {
        title: 'Kein Git-Repository',
        desc: 'Das Arbeitsverzeichnis der Sitzung liegt nicht in einem Git-Repository.'
      },
      gitMissing: {
        title: 'git ist nicht installiert',
        desc: 'Git Gui benötigt das git-Programm im PATH des Backends.'
      },
      backendOff: {
        title: 'Backend ist deaktiviert',
        desc: 'Das Git-Gui-Backend (Python-Plugin) ist deaktiviert. Aktiviere es, um den Commit-Graphen zu laden.',
        action: 'Backend aktivieren'
      },
      error: {
        title: 'Repository konnte nicht geladen werden'
      },
      retry: 'Wiederholen'
    }
  },
  ru: {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: '\u0423\u0434\u0430\u043b\u0451\u043d\u043d\u044b\u0435 \u0432\u0435\u0442\u043a\u0438'
    },

    col: {
      refs: '\u0412\u0415\u0422\u041a\u0410 / \u0422\u0415\u0413',
      graph: '\u0413\u0420\u0410\u0424',
      message: '\u0421\u041e\u041e\u0411\u0429\u0415\u041d\u0418\u0415 \u041a\u041e\u041c\u041c\u0418\u0422\u0410'
    },
    drawer: {
      title: '\u041a\u043e\u043c\u043c\u0438\u0442',
      close: '\u0417\u0430\u043a\u0440\u044b\u0442\u044c',
      copySha: '\u0421\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u0442\u044c \u0445\u0435\u0448 \u043a\u043e\u043c\u043c\u0438\u0442\u0430',
      copied: '\u0421\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u043e',
      author: '\u0410\u0432\u0442\u043e\u0440',
      committer: '\u041a\u043e\u043c\u043c\u0438\u0442\u0435\u0440',
      parents: '\u0420\u043e\u0434\u0438\u0442\u0435\u043b\u0438',
      noSelection: '\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u043a\u043e\u043c\u043c\u0438\u0442, \u0447\u0442\u043e\u0431\u044b \u0443\u0432\u0438\u0434\u0435\u0442\u044c \u0434\u0435\u0442\u0430\u043b\u0438',
      filesChanged: n => { const r = PLURAL_RU.select(n); return `${n} ${r === 'one' ? '\u0444\u0430\u0439\u043b \u0438\u0437\u043c\u0435\u043d\u0451\u043d' : r === 'few' ? '\u0444\u0430\u0439\u043b\u0430 \u0438\u0437\u043c\u0435\u043d\u0435\u043d\u043e' : '\u0444\u0430\u0439\u043b\u043e\u0432 \u0438\u0437\u043c\u0435\u043d\u0435\u043d\u043e'}` },
      pathView: '\u041f\u0443\u0442\u044c',
      treeView: '\u0414\u0435\u0440\u0435\u0432\u043e',
      back: '\u041d\u0430\u0437\u0430\u0434',
      binary: '\u0414\u0432\u043e\u0438\u0447\u043d\u044b\u0439 \u0444\u0430\u0439\u043b \u2014 diff \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d',
      truncated: 'Diff \u043e\u0431\u0440\u0435\u0437\u0430\u043d \u0434\u043e 256 \u041a\u0411',
      compareTo: 'Сравнить с',
      parentLabel: n => `Родитель ${n}`,
      noChangesForParent: 'Нет изменений относительно этого родителя'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui: Открыть',
      refresh: 'Git Gui: Обновить'
    },
    refresh: 'Обновить',
    openFullView: 'Открыть полный вид',
    commitCount: n => {
      const m10 = n % 10; const m100 = n % 100
      const f = m10 === 1 && m100 !== 11 ? '' : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? 'а' : 'ов'
      return `${n} коммит${f}`
    },
    sync: {
      ahead: n => { const r = PLURAL_RU.select(n); const f = r === 'one' ? '' : r === 'few' ? 'а' : 'ов'; return `${n} коммит${f} не отправлен${r === 'one' ? '' : 'о'}` },
      behind: n => { const r = PLURAL_RU.select(n); const f = r === 'one' ? '' : r === 'few' ? 'а' : 'ов'; return `${n} коммит${f} не загружен${r === 'one' ? '' : 'о'}` }
    },
    detached: 'отделённый HEAD',
    emptyRepo: 'коммитов пока нет',
    state: {
      loading: 'Загрузка…',
      noCwd: {
        title: 'Нет рабочего каталога',
        desc: 'Git Gui следует за активной сессией. Запустите или выберите сессию с рабочим каталогом, чтобы увидеть граф коммитов.'
      },
      notRepo: {
        title: 'Это не git-репозиторий',
        desc: 'Рабочий каталог сессии не находится внутри git-репозитория.'
      },
      gitMissing: {
        title: 'git не установлен',
        desc: 'Git Gui нужен исполняемый файл git в PATH бэкенда.'
      },
      backendOff: {
        title: 'Бэкенд отключён',
        desc: 'Бэкенд Git Gui (Python-плагин) отключён. Включите его, чтобы загрузить граф коммитов.',
        action: 'Включить бэкенд'
      },
      error: {
        title: 'Не удалось загрузить репозиторий'
      },
      retry: 'Повторить'
    }
  },
  ja: {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: '\u30ea\u30e2\u30fc\u30c8\u30d6\u30e9\u30f3\u30c1'
    },

    col: {
      refs: '\u30d6\u30e9\u30f3\u30c1 / \u30bf\u30b0',
      graph: '\u30b0\u30e9\u30d5',
      message: '\u30b3\u30df\u30c3\u30c8\u30e1\u30c3\u30bb\u30fc\u30b8'
    },
    drawer: {
      title: '\u30b3\u30df\u30c3\u30c8',
      close: '\u9589\u3058\u308b',
      copySha: '\u30b3\u30df\u30c3\u30c8\u30cf\u30c3\u30b7\u30e5\u3092\u30b3\u30d4\u30fc',
      copied: '\u30b3\u30d4\u30fc\u3057\u307e\u3057\u305f',
      author: '\u4f5c\u6210\u8005',
      committer: '\u30b3\u30df\u30c3\u30bf\u30fc',
      parents: '\u89aa',
      noSelection: '\u30b3\u30df\u30c3\u30c8\u3092\u9078\u629e\u3059\u308b\u3068\u8a73\u7d30\u304c\u8868\u793a\u3055\u308c\u307e\u3059',
      filesChanged: n => `${n} \u4ef6\u306e\u30d5\u30a1\u30a4\u30eb\u304c\u5909\u66f4`,
      pathView: '\u30d1\u30b9',
      treeView: '\u30c4\u30ea\u30fc',
      back: '\u623b\u308b',
      binary: '\u30d0\u30a4\u30ca\u30ea\u30d5\u30a1\u30a4\u30eb \u2014 diff \u306f\u3042\u308a\u307e\u305b\u3093',
      truncated: 'diff \u306f 256 KB \u3067\u5207\u308a\u6368\u3066\u3089\u308c\u307e\u3057\u305f',
      compareTo: '比較対象',
      parentLabel: n => `親 ${n}`,
      noChangesForParent: 'この親コミットとの差分はありません'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui: \u958b\u304f',
      refresh: 'Git Gui: \u66f4\u65b0'
    },
    refresh: '\u66f4\u65b0',
    openFullView: '\u30d5\u30eb\u30d3\u30e5\u30fc\u3092\u958b\u304f',
    commitCount: n => `${n} \u4ef6\u306e\u30b3\u30df\u30c3\u30c8`,
    sync: {
      ahead: n => `${n} \u4ef6\u306e\u30ed\u30fc\u30ab\u30eb\u30b3\u30df\u30c3\u30c8\u304c\u672a\u30d7\u30c3\u30b7\u30e5`,
      behind: n => `${n} \u4ef6\u306e\u30ea\u30e2\u30fc\u30c8\u30b3\u30df\u30c3\u30c8\u304c\u672a\u53d6\u5f97`
    },
    detached: 'detached HEAD',
    emptyRepo: '\u30b3\u30df\u30c3\u30c8\u306f\u307e\u3060\u3042\u308a\u307e\u305b\u3093',
    state: {
      loading: '\u8aad\u307f\u8fbc\u307f\u4e2d\u2026',
      noCwd: {
        title: '\u4f5c\u696d\u30c7\u30a3\u30ec\u30af\u30c8\u30ea\u304c\u3042\u308a\u307e\u305b\u3093',
        desc: 'Git Gui \u306f\u30a2\u30af\u30c6\u30a3\u30d6\u306a\u30bb\u30c3\u30b7\u30e7\u30f3\u306b\u8ffd\u5f93\u3057\u307e\u3059\u3002\u4f5c\u696d\u30c7\u30a3\u30ec\u30af\u30c8\u30ea\u306e\u3042\u308b\u30bb\u30c3\u30b7\u30e7\u30f3\u3092\u958b\u59cb\u307e\u305f\u306f\u30d5\u30a9\u30fc\u30ab\u30b9\u3059\u308b\u3068\u30b3\u30df\u30c3\u30c8\u30b0\u30e9\u30d5\u304c\u8868\u793a\u3055\u308c\u307e\u3059\u3002'
      },
      notRepo: {
        title: 'git \u30ea\u30dd\u30b8\u30c8\u30ea\u3067\u306f\u3042\u308a\u307e\u305b\u3093',
        desc: '\u30bb\u30c3\u30b7\u30e7\u30f3\u306e\u4f5c\u696d\u30c7\u30a3\u30ec\u30af\u30c8\u30ea\u306f git \u30ea\u30dd\u30b8\u30c8\u30ea\u5185\u306b\u3042\u308a\u307e\u305b\u3093\u3002'
      },
      gitMissing: {
        title: 'git \u304c\u30a4\u30f3\u30b9\u30c8\u30fc\u30eb\u3055\u308c\u3066\u3044\u307e\u305b\u3093',
        desc: 'Git Gui \u306b\u306f\u30d0\u30c3\u30af\u30a8\u30f3\u30c9\u306e PATH \u4e0a\u306e git \u5b9f\u884c\u30d5\u30a1\u30a4\u30eb\u304c\u5fc5\u8981\u3067\u3059\u3002'
      },
      backendOff: {
        title: '\u30d0\u30c3\u30af\u30a8\u30f3\u30c9\u304c\u7121\u52b9\u3067\u3059',
        desc: 'Git Gui \u306e\u30d0\u30c3\u30af\u30a8\u30f3\u30c9\uff08Python \u30d7\u30e9\u30b0\u30a4\u30f3\uff09\u304c\u7121\u52b9\u306b\u306a\u3063\u3066\u3044\u307e\u3059\u3002\u6709\u52b9\u306b\u3059\u308b\u3068\u30b3\u30df\u30c3\u30c8\u30b0\u30e9\u30d5\u3092\u8aad\u307f\u8fbc\u3081\u307e\u3059\u3002',
        action: '\u30d0\u30c3\u30af\u30a8\u30f3\u30c9\u3092\u6709\u52b9\u5316'
      },
      error: {
        title: '\u30ea\u30dd\u30b8\u30c8\u30ea\u3092\u8aad\u307f\u8fbc\u3081\u307e\u305b\u3093\u3067\u3057\u305f'
      },
      retry: '\u518d\u8a66\u884c'
    }
  },
  zh: {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: '\u8fdc\u7a0b\u5206\u652f'
    },

    col: {
      refs: '\u5206\u652f / \u6807\u7b7e',
      graph: '\u56fe\u8c31',
      message: '\u63d0\u4ea4\u4fe1\u606f'
    },
    drawer: {
      title: '\u63d0\u4ea4',
      close: '\u5173\u95ed',
      copySha: '\u590d\u5236\u63d0\u4ea4\u54c8\u5e0c',
      copied: '\u5df2\u590d\u5236',
      author: '\u4f5c\u8005',
      committer: '\u63d0\u4ea4\u8005',
      parents: '\u7236\u8282\u70b9',
      noSelection: '\u9009\u62e9\u4e00\u4e2a\u63d0\u4ea4\u4ee5\u67e5\u770b\u8be6\u60c5',
      filesChanged: n => `\u66f4\u6539\u4e86 ${n} \u4e2a\u6587\u4ef6`,
      pathView: '\u8def\u5f84',
      treeView: '\u6811',
      back: '\u8fd4\u56de',
      binary: '\u4e8c\u8fdb\u5236\u6587\u4ef6\u2014\u65e0\u53ef\u663e\u793a\u7684\u5dee\u5f02',
      truncated: '\u5dee\u5f02\u5df2\u622a\u65ad\u81f3 256 KB',
      compareTo: '对比',
      parentLabel: n => `父节点 ${n}`,
      noChangesForParent: '与此父节点相比没有更改'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui\uff1a\u6253\u5f00',
      refresh: 'Git Gui\uff1a\u5237\u65b0'
    },
    refresh: '\u5237\u65b0',
    openFullView: '\u6253\u5f00\u5b8c\u6574\u89c6\u56fe',
    commitCount: n => `${n} \u4e2a\u63d0\u4ea4`,
    sync: {
      ahead: n => `${n} \u4e2a\u672c\u5730\u63d0\u4ea4\u672a\u63a8\u9001`,
      behind: n => `${n} \u4e2a\u8fdc\u7a0b\u63d0\u4ea4\u672a\u62c9\u53d6`
    },
    detached: '\u5206\u79bb\u7684 HEAD',
    emptyRepo: '\u5c1a\u65e0\u63d0\u4ea4',
    state: {
      loading: '\u52a0\u8f7d\u4e2d\u2026',
      noCwd: {
        title: '\u6ca1\u6709\u5de5\u4f5c\u76ee\u5f55',
        desc: 'Git Gui \u8ddf\u968f\u5f53\u524d\u4f1a\u8bdd\u3002\u542f\u52a8\u6216\u805a\u7126\u4e00\u4e2a\u5e26\u6709\u5de5\u4f5c\u76ee\u5f55\u7684\u4f1a\u8bdd\u5373\u53ef\u67e5\u770b\u5176\u63d0\u4ea4\u56fe\u3002'
      },
      notRepo: {
        title: '\u4e0d\u662f git \u4ed3\u5e93',
        desc: '\u4f1a\u8bdd\u7684\u5de5\u4f5c\u76ee\u5f55\u4e0d\u5728 git \u4ed3\u5e93\u4e2d\u3002'
      },
      gitMissing: {
        title: '\u672a\u5b89\u88c5 git',
        desc: 'Git Gui \u9700\u8981\u540e\u7aef PATH \u4e2d\u7684 git \u53ef\u6267\u884c\u6587\u4ef6\u3002'
      },
      backendOff: {
        title: '\u540e\u7aef\u5df2\u7981\u7528',
        desc: 'Git Gui \u7684\u540e\u7aef\uff08Python \u63d2\u4ef6\uff09\u5df2\u7981\u7528\u3002\u542f\u7528\u540e\u5373\u53ef\u52a0\u8f7d\u63d0\u4ea4\u56fe\u3002',
        action: '\u542f\u7528\u540e\u7aef'
      },
      error: {
        title: '\u65e0\u6cd5\u52a0\u8f7d\u4ed3\u5e93'
      },
      retry: '\u91cd\u8bd5'
    }
  },
  'zh-hant': {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: '\u9060\u7a0b\u5206\u652f'
    },

    col: {
      refs: '\u5206\u652f / \u6a19\u7c64',
      graph: '\u5716\u8b9c',
      message: '\u63d0\u4ea4\u8a0a\u606f'
    },
    drawer: {
      title: '\u63d0\u4ea4',
      close: '\u95dc\u9589',
      copySha: '\u8907\u88fd\u63d0\u4ea4\u96dc\u6e4a',
      copied: '\u5df2\u8907\u88fd',
      author: '\u4f5c\u8005',
      committer: '\u63d0\u4ea4\u8005',
      parents: '\u7236\u7bc0\u9ede',
      noSelection: '\u9078\u64c7\u4e00\u500b\u63d0\u4ea4\u4ee5\u6aa2\u8996\u8a73\u60c5',
      filesChanged: n => `\u8b8a\u66f4\u4e86 ${n} \u500b\u6a94\u6848`,
      pathView: '\u8def\u5f91',
      treeView: '\u6a39',
      back: '\u8fd4\u56de',
      binary: '\u4e8c\u9032\u4f4d\u6a94\u6848\u2014\u7121\u53ef\u986f\u793a\u7684\u5dee\u7570',
      truncated: '\u5dee\u7570\u5df2\u622a\u65b7\u81f3 256 KB',
      compareTo: '對比',
      parentLabel: n => `父節點 ${n}`,
      noChangesForParent: '與此父節點相比沒有變更'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui\uff1a\u958b\u555f',
      refresh: 'Git Gui\uff1a\u91cd\u65b0\u6574\u7406'
    },
    refresh: '\u91cd\u65b0\u6574\u7406',
    openFullView: '\u958b\u555f\u5b8c\u6574\u6aa2\u8996',
    commitCount: n => `${n} \u500b\u63d0\u4ea4`,
    sync: {
      ahead: n => `${n} \u500b\u672c\u5730\u63d0\u4ea4\u672a\u63a8\u9001`,
      behind: n => `${n} \u500b\u9060\u7aef\u63d0\u4ea4\u672a\u62c9\u53d6`
    },
    detached: '\u5206\u96e2\u7684 HEAD',
    emptyRepo: '\u5c1a\u7121\u63d0\u4ea4',
    state: {
      loading: '\u8f09\u5165\u4e2d\u2026',
      noCwd: {
        title: '\u6c92\u6709\u5de5\u4f5c\u76ee\u9304',
        desc: 'Git Gui \u8ddf\u96a8\u76ee\u524d\u5de5\u4f5c\u968e\u6bb5\u3002\u555f\u52d5\u6216\u805a\u7126\u4e00\u500b\u5e36\u6709\u5de5\u4f5c\u76ee\u9304\u7684\u5de5\u4f5c\u968e\u6bb5\u5373\u53ef\u6aa2\u8996\u5176\u63d0\u4ea4\u5716\u3002'
      },
      notRepo: {
        title: '\u4e0d\u662f git \u5132\u5b58\u5eab',
        desc: '\u5de5\u4f5c\u968e\u6bb5\u7684\u5de5\u4f5c\u76ee\u9304\u4e0d\u5728 git \u5132\u5b58\u5eab\u4e2d\u3002'
      },
      gitMissing: {
        title: '\u672a\u5b89\u88dd git',
        desc: 'Git Gui \u9700\u8981\u5f8c\u7aef PATH \u4e2d\u7684 git \u53ef\u57f7\u884c\u6a94\u3002'
      },
      backendOff: {
        title: '\u5f8c\u7aef\u5df2\u505c\u7528',
        desc: 'Git Gui \u7684\u5f8c\u7aef\uff08Python \u5916\u639b\uff09\u5df2\u505c\u7528\u3002\u555f\u7528\u5f8c\u5373\u53ef\u8f09\u5165\u63d0\u4ea4\u5716\u3002',
        action: '\u555f\u7528\u5f8c\u7aef'
      },
      error: {
        title: '\u7121\u6cd5\u8f09\u5165\u5132\u5b58\u5eab'
      },
      retry: '\u91cd\u8a66'
    }
  },
  ar: {
    chip: {
      current: n => `${n} (HEAD)`
    },
    toggle: {
      remotes: '\u0627\u0644\u0641\u0631\u0648\u0639 \u0627\u0644\u0628\u0639\u064a\u062f\u0629'
    },

    col: {
      refs: '\u0641\u0631\u0639 / \u0648\u0633\u0645',
      graph: '\u0645\u062e\u0637\u0637',
      message: '\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u0627\u0644\u062a\u0632\u0627\u0645'
    },
    drawer: {
      title: '\u0627\u0644\u062a\u0632\u0627\u0645',
      close: '\u0625\u063a\u0644\u0627\u0642',
      copySha: '\u0646\u0633\u062e \u0628\u0627\u0634\u0629 \u0627\u0644\u0627\u0644\u062a\u0632\u0627\u0645',
      copied: '\u062a\u0645 \u0627\u0644\u0646\u0633\u062e',
      author: '\u0627\u0644\u0645\u0624\u0644\u0641',
      committer: '\u0627\u0644\u0645\u064f\u0644\u062a\u0632\u0650\u0645',
      parents: '\u0627\u0644\u0622\u0628\u0627\u0621',
      noSelection: '\u0627\u062e\u062a\u0631 \u0627\u0644\u062a\u0632\u0627\u0645\u0627\u064b \u0644\u0639\u0631\u0636 \u062a\u0641\u0627\u0635\u064a\u0644\u0647',
      filesChanged: n => { const r = PLURAL_AR.select(n); return r === 'zero' ? '\u0644\u0627 \u0645\u0644\u0641\u0627\u062a \u0645\u0639\u062f\u0644\u0629' : r === 'one' ? '\u0645\u0644\u0641 \u0648\u0627\u062d\u062f \u0645\u0639\u062f\u0644' : r === 'two' ? '\u0645\u0644\u0641\u0627\u0646 \u0645\u0639\u062f\u0644\u0627\u0646' : `${n} \u0645\u0644\u0641\u0627\u062a \u0645\u0639\u062f\u0644\u0629` },
      pathView: '\u0645\u0633\u0627\u0631',
      treeView: '\u0634\u062c\u0631\u0629',
      back: '\u0631\u062c\u0648\u0639',
      binary: '\u0645\u0644\u0641 \u062b\u0646\u0627\u0626\u064a \u2014 \u0644\u0627 diff \u0644\u0644\u0639\u0631\u0636',
      truncated: '\u062a\u0645 \u0627\u0642\u062a\u0637\u0627\u0639 diff \u0639\u0646\u062f 256 \u0643\u064a\u0644\u0648\u0628\u0627\u064a\u062a',
      compareTo: 'مقارنة مع',
      parentLabel: n => `الأب ${n}`,
      noChangesForParent: 'لا توجد تغييرات مقارنة بهذا الأب'
    },
    refs: {
      more: n => `+${n}`
    },
    nav: 'Git Gui',
    pageTitle: 'Git Gui',
    paneTitle: 'Git Gui',
    command: {
      open: 'Git Gui: فتح',
      refresh: 'Git Gui: تحديث'
    },
    refresh: 'تحديث',
    openFullView: 'فتح العرض الكامل',
    commitCount: n => `${n} من الالتزامات`,
    sync: {
      ahead: n => { const r = PLURAL_AR.select(n); return r === 'zero' ? 'لا التزامات محلية غير متزامنة' : r === 'one' ? 'التزام محلي واحد غير متزامن' : r === 'two' ? 'التزامان محليان غير متزامنين' : `${n} التزاماً محلياً غير متزامن` },
      behind: n => { const r = PLURAL_AR.select(n); return r === 'zero' ? 'لا التزامات بعيدة غير منزّلة' : r === 'one' ? 'التزام بعيد واحد غير منزّل' : r === 'two' ? 'التزامان بعيدان غير منزّلين' : `${n} التزاماً بعيداً غير منزّل` }
    },
    detached: 'HEAD منفصل',
    emptyRepo: 'لا توجد التزامات بعد',
    state: {
      loading: 'جارٍ التحميل…',
      noCwd: {
        title: 'لا يوجد مجلد عمل',
        desc: 'يتبع Git Gui الجلسة النشطة. ابدأ جلسة لها مجلد عمل أو ركّز عليها لعرض مخطط الالتزامات.'
      },
      notRepo: {
        title: 'ليس مستودع git',
        desc: 'مجلد عمل الجلسة ليس داخل مستودع git.'
      },
      gitMissing: {
        title: 'git غير مثبت',
        desc: 'يحتاج Git Gui إلى ملف git التنفيذي في PATH الخلفية.'
      },
      backendOff: {
        title: 'الخلفية معطلة',
        desc: 'خلفية Git Gui (إضافة بايثون) معطلة. فعّلها لتحميل مخطط الالتزامات.',
        action: 'تفعيل الخلفية'
      },
      error: {
        title: 'تعذر تحميل المستودع'
      },
      retry: 'إعادة المحاولة'
    }
  }
}
