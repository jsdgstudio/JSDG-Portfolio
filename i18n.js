// i18n.js — EN/ES string table and toggle logic.
// No build step, no framework: this file is loaded as a plain <script> before
// the page's own inline script, and exposes `window.JSDG_I18N`.
//
// Resolution order: ?lang= in the URL -> localStorage['jsdg-lang'] -> 'en'.
// English is the default because the audience is international recruiters.
(() => {
  'use strict';

  const STORAGE_KEY = 'jsdg-lang';

  const STRINGS = {
    en: {
      'meta.title': 'Jaime Silva — Designer & Front-End Developer',
      'meta.description': 'Designer and front-end developer in Concepción, Chile. I take products from identity systems to shipped code — for clients in the US and Colombia.',

      'nav.home_aria': 'Home — Jaime Silva',
      'nav.main_aria': 'Main navigation',
      'nav.about': 'About',
      'nav.studio': 'Studio',
      'nav.projects': 'Work',
      'nav.experience': 'Experience',
      'nav.contact': 'Contact',
      'nav.toggle_aria': 'Open menu',
      'nav.lang_toggle_aria': 'Switch language',

      'hero.aria_label': 'Introduction',
      'hero.eyebrow': 'Graphic Designer & UX/UI',
      'hero.line1': 'I create',
      'hero.line2': 'identities',
      'hero.line3': 'that connect.',
      'hero.sub': 'Based in Concepción, Chile.',
      'hero.cta_projects': 'View projects',
      'hero.cta_contact': "Let's talk",
      'hero.scroll': 'scroll',

      'about.title': 'About',
      'about.photo_alt': 'Jaime Silva, designer and front-end developer, founder of TT estudio in Concepción, Chile',
      'about.caption': 'Concepción, Chile',
      'about.lead': 'Designer and front-end developer. I take a product from its identity system through to the code that ships it.',
      'about.body1': 'I run TT estudio, an independent practice working with clients in the United States and Colombia. Before that: ten years inside newsrooms and research centres, where the deadline was daily and the brief was rarely finished.',
      'about.body2': 'The work joins two ends that usually sit apart — brand systems with real rules, and the front-ends that implement them. AI tooling is part of how I build: the design system I wrote for grIP is structured to be read by agents as well as by people.',
      'about.skills_label': 'Practice',

      'skill.design_systems': 'Design Systems',
      'skill.frontend': 'Front-End Development',
      'skill.product': 'Product Design',
      'skill.identity': 'Brand & Visual Identity',
      'skill.editorial': 'Editorial Design',
      'skill.ai': 'AI Integration',
      'location.concepcion': 'Concepción, Chile',

      'studio.title': 'The studio',
      'studio.lead': 'Since 2025 the work has run through TT estudio, an independent practice. Two clients, two countries, and the whole arc of each project: research, identity, interface, and the deployed front-end.',
      'studio.role_label': 'Role',
      'studio.role': 'Founder — design and front-end',
      'studio.period_label': 'Period',
      'studio.period': '2025 — present',
      'studio.based_label': 'Based in',
      'studio.based': 'Concepción, Chile — working remotely',
      'studio.clients_label': 'Clients',

      'client1.name': 'grIP Venture Collective',
      'client1.place': 'United States',
      'client1.role': 'Brand system, design system and production site, handed over with a CMS the team edits on their own.',
      'client1.stack': 'Next.js · React · Sanity · Vercel',
      'client2.name': 'Meridiana Journeys',
      'client2.place': 'Colombia',
      'client2.role': 'Bilingual cultural-travel product: routed ES/EN content, design tokens, and a written product spec behind it.',
      'client2.stack': 'Next.js · React · Tailwind',

      'metrics.aria': 'Career figures',
      'metric1.value': '10+',
      'metric1.label': 'Years designing to a daily deadline',
      'metric2.value': '1,400+',
      'metric2.label': 'Editorial pieces produced at BioBioChile',
      'metric3.value': '1.6M',
      'metric3.label': 'Instagram audience at the outlet it ran on',
      'metric4.value': '2',
      'metric4.label': 'International clients — United States, Colombia',

      'experience.title': 'Experience',
      'experience.subtitle': 'Ten years of visual work, moving from print deadlines to shipped interfaces.',
      'exp1.period': '2025 — present',
      'exp1.org': 'TT estudio',
      'exp1.role': 'Founder — design and front-end',
      'exp1.desc': 'Independent practice. Brand systems, product design and Next.js front-ends for clients in the United States and Colombia.',
      'exp2.period': '2024 — 2025',
      'exp2.org': 'Synaptech',
      'exp2.role': 'UX/UI, web and brand designer',
      'exp2.desc': 'Full institutional site and visual identity for a neuromodulation clinic, built for patients with no clinical background. Figma, WordPress.',
      'exp3.period': '2024 — Jan 2025',
      'exp3.org': 'CePIA — Universidad de Concepción',
      'exp3.role': 'UX/UI designer and researcher',
      'exp3.desc': 'Redesign of the research centre site: information architecture and navigation for an academic audience, and complex technical material made readable.',
      'exp4.period': '2023',
      'exp4.org': 'MKT Street',
      'exp4.role': 'Content manager and digital designer',
      'exp4.desc': 'Led a creative team of three to four people across digital campaigns.',
      'exp5.period': '2015 — 2022',
      'exp5.org': 'BioBioChile',
      'exp5.role': 'Editorial designer and illustrator',
      'exp5.desc': 'Seven years of information design under breaking-news pressure: 1,400+ pieces, at least four a week, from static graphics to motion.',

      'projects.title': 'Work',
      'projects.subtitle': 'Four projects. Two current studio clients, two from the years before — brand system, product spec, shipped front-end, daily editorial.',
      'projects.view_behance': 'View on Behance',
      'projects.visit_site': 'Visit the site',
      'projects.footer_cta': 'Full portfolio on Behance',

      'project1.aria': 'Visit the grIP Venture Collective site',
      'project1.alt': 'grIP Venture Collective — homepage of the production site',
      'project1.tag': 'Web Development · United States',
      'project1.title': 'grIP Venture Collective',
      'project1.desc': 'A venture platform taken end to end: brand rebuild, then a design system of 171 tokens and 12 components, then an eight-page site on Next.js 16 and React 19 with Sanity behind it, so the team edits their own copy without calling me.',
      'project1.note': 'The design system also ships as a skill an AI agent can read and build against — 25 guideline cards and a bundled component library, not a PDF nobody opens.',
      'project1.stack': 'Next.js 16 · React 19 · Sanity · Tailwind 4 · TypeScript · Vercel',
      'project1.status': 'In production · 95 commits · client domain pending',

      'project2.aria': 'Visit the Meridiana Journeys site',
      'project2.alt': 'Meridiana Journeys — homepage, cultural travel across Colombia',
      'project2.tag': 'Product Design · Colombia',
      'project2.title': 'Meridiana Journeys',
      'project2.desc': 'Cultural travel for readers rather than bookers. A written product spec came first; the build follows it — bilingual ES/EN on real localised routes, a token-driven type and colour system, and a journal that carries editorial weight instead of decorating the page.',
      'project2.stack': 'Next.js 14 · React · Tailwind · Framer Motion · TypeScript',

      'project3.aria': 'Visit the Synaptech site',
      'project3.alt': 'Synaptech — homepage of a neuromodulation clinic site',
      'project3.tag': 'Product Design · Chile',
      'project3.title': 'Synaptech',
      'project3.desc': 'Site and visual identity for a neuromodulation clinic. Figma prototypes iterated with the stakeholders, then built on WordPress deliberately — the clinic keeps it running without a developer on retainer.',
      'project3.stack': 'Figma · WordPress · Responsive design',

      'project4.aria': 'View the BioBioChile editorial archive on Behance',
      'project4.alt': 'Four editorial pieces from the BioBioChile archive: eclipse data map, Eloísa Díaz feature, wildfire coverage, Neptune illustration',
      'project4.tag': 'Information Design · Chile',
      'project4.title': 'BioBioChile',
      'project4.desc': 'Seven years of daily news graphics for one of Chile’s largest digital outlets: 1,400+ pieces produced, 220 kept for the archive. Static infographics, motion graphics and animated explainers, made against a breaking-news clock.',
      'project4.stack': 'Editorial infographics · Motion graphics · Illustration',

      'contact.title': 'Got a project?',
      'contact.lead': "Tell me what you're working on.<br>I reply within 24 hours.",
      'contact.social_aria': 'Social links',

      'form.name_label': 'Name',
      'form.name_placeholder': 'Your full name',
      'form.email_label': 'Email',
      'form.email_placeholder': 'you@email.com',
      'form.message_label': 'Message',
      'form.message_placeholder': 'Tell me about your project…',
      'form.submit': 'Send message',
      'form.sending': 'Sending…',
      'form.error_empty': 'Please fill in every field before sending.',
      'form.success_mailto': 'Your mail client just opened. Send the draft to complete the message.',
      'form.success_direct': "Thanks — I'll reply within 24 hours.",
      'form.error_generic': "Couldn't send it. Email me directly at",

      'footer.home_aria': 'Back to top',

      'gyro.activate': 'Enable tilt',
      'gyro.activate_aria': 'Enable gyroscope tilt effect'
    },

    es: {
      'meta.title': 'Jaime Silva — Diseñador y Desarrollador Front-End',
      'meta.description': 'Diseñador y desarrollador front-end en Concepción, Chile. Llevo productos desde su sistema de identidad hasta el código que los publica — para clientes en Estados Unidos y Colombia.',

      'nav.home_aria': 'Inicio — Jaime Silva',
      'nav.main_aria': 'Navegación principal',
      'nav.about': 'Sobre mí',
      'nav.studio': 'Estudio',
      'nav.projects': 'Trabajo',
      'nav.experience': 'Experiencia',
      'nav.contact': 'Contacto',
      'nav.toggle_aria': 'Abrir menú',
      'nav.lang_toggle_aria': 'Cambiar idioma',

      'hero.aria_label': 'Presentación',
      'hero.eyebrow': 'Diseñador Gráfico & UX/UI',
      'hero.line1': 'Creo',
      'hero.line2': 'identidades',
      'hero.line3': 'que conectan.',
      'hero.sub': 'Basado en Concepción, Chile.',
      'hero.cta_projects': 'Ver proyectos',
      'hero.cta_contact': 'Hablemos',
      'hero.scroll': 'scroll',

      'about.title': 'Sobre mí',
      'about.photo_alt': 'Jaime Silva, diseñador y desarrollador front-end, fundador de TT estudio en Concepción, Chile',
      'about.caption': 'Concepción, Chile',
      'about.lead': 'Diseñador y desarrollador front-end. Llevo un producto desde su sistema de identidad hasta el código que lo publica.',
      'about.body1': 'Dirijo TT estudio, una práctica independiente con clientes en Estados Unidos y Colombia. Antes: diez años dentro de redacciones y centros de investigación, donde el plazo era diario y el encargo casi nunca venía cerrado.',
      'about.body2': 'El trabajo junta dos extremos que suelen ir por separado — sistemas de marca con reglas reales, y los front-ends que los implementan. La IA es parte de cómo construyo: el design system que escribí para grIP está estructurado para que lo lean agentes tanto como personas.',
      'about.skills_label': 'Práctica',

      'skill.design_systems': 'Design Systems',
      'skill.frontend': 'Desarrollo Front-End',
      'skill.product': 'Diseño de Producto',
      'skill.identity': 'Marca e Identidad Visual',
      'skill.editorial': 'Diseño Editorial',
      'skill.ai': 'Integración de IA',
      'location.concepcion': 'Concepción, Chile',

      'studio.title': 'El estudio',
      'studio.lead': 'Desde 2025 el trabajo pasa por TT estudio, una práctica independiente. Dos clientes, dos países, y el arco completo de cada proyecto: investigación, identidad, interfaz y el front-end desplegado.',
      'studio.role_label': 'Rol',
      'studio.role': 'Fundador — diseño y front-end',
      'studio.period_label': 'Período',
      'studio.period': '2025 — presente',
      'studio.based_label': 'Base',
      'studio.based': 'Concepción, Chile — trabajo remoto',
      'studio.clients_label': 'Clientes',

      'client1.name': 'grIP Venture Collective',
      'client1.place': 'Estados Unidos',
      'client1.role': 'Sistema de marca, design system y sitio en producción, entregado con un CMS que el equipo edita por su cuenta.',
      'client1.stack': 'Next.js · React · Sanity · Vercel',
      'client2.name': 'Meridiana Journeys',
      'client2.place': 'Colombia',
      'client2.role': 'Producto bilingüe de turismo cultural: contenido ES/EN con ruteo propio, design tokens y una especificación de producto detrás.',
      'client2.stack': 'Next.js · React · Tailwind',

      'metrics.aria': 'Cifras de trayectoria',
      'metric1.value': '10+',
      'metric1.label': 'Años diseñando con plazo diario',
      'metric2.value': '1.400+',
      'metric2.label': 'Piezas editoriales producidas en BioBioChile',
      'metric3.value': '1,6M',
      'metric3.label': 'Audiencia en Instagram del medio donde salieron',
      'metric4.value': '2',
      'metric4.label': 'Clientes internacionales — Estados Unidos, Colombia',

      'experience.title': 'Experiencia',
      'experience.subtitle': 'Diez años de trabajo visual, del cierre de imprenta a la interfaz publicada.',
      'exp1.period': '2025 — presente',
      'exp1.org': 'TT estudio',
      'exp1.role': 'Fundador — diseño y front-end',
      'exp1.desc': 'Práctica independiente. Sistemas de marca, diseño de producto y front-ends en Next.js para clientes de Estados Unidos y Colombia.',
      'exp2.period': '2024 — 2025',
      'exp2.org': 'Synaptech',
      'exp2.role': 'Diseñador UX/UI, web y marca',
      'exp2.desc': 'Sitio institucional e identidad visual completos para un centro de neuromodulación, pensados para pacientes sin formación clínica. Figma, WordPress.',
      'exp3.period': '2024 — Ene 2025',
      'exp3.org': 'CePIA — Universidad de Concepción',
      'exp3.role': 'Diseñador UX/UI e investigador',
      'exp3.desc': 'Rediseño del sitio del centro de investigación: arquitectura de información y navegación para audiencia académica, y material técnico complejo vuelto legible.',
      'exp4.period': '2023',
      'exp4.org': 'MKT Street',
      'exp4.role': 'Content manager y diseñador digital',
      'exp4.desc': 'Lideré un equipo creativo de tres a cuatro personas en campañas digitales.',
      'exp5.period': '2015 — 2022',
      'exp5.org': 'BioBioChile',
      'exp5.role': 'Diseñador editorial e ilustrador',
      'exp5.desc': 'Siete años de diseño de información bajo presión de última hora: 1.400+ piezas, mínimo cuatro por semana, del gráfico estático al motion.',

      'projects.title': 'Trabajo',
      'projects.subtitle': 'Cuatro proyectos. Dos clientes actuales del estudio y dos de los años anteriores — sistema de marca, especificación de producto, front-end en producción y editorial diario.',
      'projects.view_behance': 'Ver en Behance',
      'projects.visit_site': 'Ver el sitio',
      'projects.footer_cta': 'Portafolio completo en Behance',

      'project1.aria': 'Ver el sitio de grIP Venture Collective',
      'project1.alt': 'grIP Venture Collective — portada del sitio en producción',
      'project1.tag': 'Desarrollo Web · Estados Unidos',
      'project1.title': 'grIP Venture Collective',
      'project1.desc': 'Una plataforma de venture capital de punta a punta: rediseño de marca, después un design system de 171 tokens y 12 componentes, y sobre eso un sitio de ocho páginas en Next.js 16 y React 19 con Sanity detrás, para que el equipo edite sus propios textos sin llamarme.',
      'project1.note': 'El design system además se entrega como una skill que un agente de IA puede leer y usar para construir — 25 fichas de lineamientos y una librería de componentes empaquetada, no un PDF que nadie abre.',
      'project1.stack': 'Next.js 16 · React 19 · Sanity · Tailwind 4 · TypeScript · Vercel',
      'project1.status': 'En producción · 95 commits · dominio del cliente pendiente',

      'project2.aria': 'Ver el sitio de Meridiana Journeys',
      'project2.alt': 'Meridiana Journeys — portada, viaje cultural por Colombia',
      'project2.tag': 'Diseño de Producto · Colombia',
      'project2.title': 'Meridiana Journeys',
      'project2.desc': 'Viaje cultural pensado para quien lee, no para quien reserva. Primero se escribió la especificación de producto y el desarrollo la sigue: bilingüe ES/EN con rutas localizadas reales, sistema tipográfico y cromático por tokens, y un journal con peso editorial propio en vez de decorativo.',
      'project2.stack': 'Next.js 14 · React · Tailwind · Framer Motion · TypeScript',

      'project3.aria': 'Ver el sitio de Synaptech',
      'project3.alt': 'Synaptech — portada del sitio de un centro de neuromodulación',
      'project3.tag': 'Diseño de Producto · Chile',
      'project3.title': 'Synaptech',
      'project3.desc': 'Sitio e identidad visual para un centro de neuromodulación. Prototipos en Figma iterados con los stakeholders y construcción en WordPress por decisión: el centro lo mantiene sin depender de un desarrollador.',
      'project3.stack': 'Figma · WordPress · Diseño responsivo',

      'project4.aria': 'Ver el archivo editorial de BioBioChile en Behance',
      'project4.alt': 'Cuatro piezas del archivo BioBioChile: mapa de datos del eclipse, reportaje sobre Eloísa Díaz, cobertura de incendios forestales, ilustración de Neptuno',
      'project4.tag': 'Diseño de Información · Chile',
      'project4.title': 'BioBioChile',
      'project4.desc': 'Siete años de gráfica diaria para uno de los medios digitales más grandes de Chile: 1.400+ piezas producidas, 220 conservadas en el archivo. Infografía estática, motion graphics y explicativos animados, contra reloj de última hora.',
      'project4.stack': 'Infografía editorial · Motion graphics · Ilustración',

      'contact.title': '¿Tienes un proyecto?',
      'contact.lead': 'Cuéntame en qué estás trabajando.<br>Respondo en menos de 24 horas.',
      'contact.social_aria': 'Redes sociales',

      'form.name_label': 'Nombre',
      'form.name_placeholder': 'Tu nombre completo',
      'form.email_label': 'Email',
      'form.email_placeholder': 'tu@email.com',
      'form.message_label': 'Mensaje',
      'form.message_placeholder': 'Cuéntame sobre tu proyecto...',
      'form.submit': 'Enviar mensaje',
      'form.sending': 'Enviando…',
      'form.error_empty': 'Completa todos los campos antes de enviar.',
      'form.success_mailto': 'Se abrió tu cliente de correo. Envía el borrador para completar el contacto.',
      'form.success_direct': 'Gracias, te respondo antes de 24 horas.',
      'form.error_generic': 'No se pudo enviar. Escríbeme directo a',

      'footer.home_aria': 'Volver al inicio',

      'gyro.activate': 'Activar giro',
      'gyro.activate_aria': 'Activar efecto giroscopio'
    }
  };

  function resolveLang() {
    const url = new URL(window.location.href);
    const fromUrl = url.searchParams.get('lang');
    if (fromUrl === 'en' || fromUrl === 'es') return fromUrl;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'es') return stored;
    } catch (e) { /* storage unavailable — fall through to default */ }
    return 'en';
  }

  function t(lang, key) {
    return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
  }

  // Applies every data-i18n / data-i18n-attr / data-i18n-html node for `lang`,
  // then syncs <html lang>, <title>, meta description and the URL.
  function applyLang(lang) {
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(lang, el.getAttribute('data-i18n'));
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(lang, el.getAttribute('data-i18n-html'));
    });

    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.getAttribute('data-i18n-attr').split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        if (attr && key) el.setAttribute(attr, t(lang, key));
      });
    });

    document.title = t(lang, 'meta.title');
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t(lang, 'meta.description'));
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute('content', lang === 'es' ? 'es_CL' : 'en_US');
    const ogLocaleAlt = document.querySelector('meta[property="og:locale:alternate"]');
    if (ogLocaleAlt) ogLocaleAlt.setAttribute('content', lang === 'es' ? 'en_US' : 'es_CL');

    document.querySelectorAll('[data-lang-toggle] [data-lang-code]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-lang-code') === lang);
    });

    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }

    const url = new URL(window.location.href);
    if (lang === 'es') url.searchParams.set('lang', 'es');
    else url.searchParams.delete('lang');
    window.history.replaceState({}, '', url);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', url.href);
  }

  function setLang(lang) {
    if (lang !== 'en' && lang !== 'es') return;
    applyLang(lang);
  }

  window.JSDG_I18N = { t, setLang, getStrings: () => STRINGS };

  document.addEventListener('DOMContentLoaded', () => {
    applyLang(resolveLang());
    document.querySelectorAll('[data-lang-toggle] button[data-lang-code]').forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang-code')));
    });
  });
})();
