// src/pdf/handlebars-loader.ts
import * as fs from 'fs';
import * as path from 'path';
import * as handlebars from 'handlebars';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

@Injectable()
export class HandlebarsLoader implements OnModuleInit {
  private readonly logger = new Logger(HandlebarsLoader.name);
  private readonly cache = new Map<string, HandlebarsTemplateDelegate>();

  private readonly templatesDir = path.join(__dirname, 'templates');
  private readonly globalPartialsDir = path.join(this.templatesDir, 'partials');
  private readonly layoutsDir = path.join(this.templatesDir, 'layouts');
  private readonly pagesDir = path.join(this.templatesDir, 'pages');
  private readonly stylesDir = path.join(this.templatesDir, 'styles');

  onModuleInit() {
    this.registerHelpers();
    this.registerGlobalPartials();
    this.registerLayouts();       // ← NOUVEAU
    this.registerEntityPartials();
    this.logRegisteredPartials(); // ← NOUVEAU (debug)
  }

  /* ---------- Enregistrement ---------- */

  private registerGlobalPartials(): void {
    this.walk(this.globalPartialsDir, '');
  }

  private registerLayouts(): void {
    // Enregistre layouts/document.hbs sous le nom "layouts/document"
    this.walk(this.layoutsDir, 'layouts');
  }

  private registerEntityPartials(): void {
    if (!fs.existsSync(this.pagesDir)) return;
    for (const entity of fs.readdirSync(this.pagesDir)) {
      const partials = path.join(this.pagesDir, entity, 'partials');
      if (fs.existsSync(partials)) this.walk(partials, entity);
    }
  }

  private walk(dir: string, prefix: string, rel = ''): void {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        this.walk(full, prefix, rel ? `${rel}/${entry.name}` : entry.name);
      } else if (entry.name.endsWith('.hbs')) {
        const relPath = rel ? `${rel}/${entry.name.replace('.hbs', '')}` : entry.name.replace('.hbs', '');
        const name = prefix ? `${prefix}/${relPath}` : relPath;
        handlebars.registerPartial(name, fs.readFileSync(full, 'utf8'));
      }
    }
  }

  /* ---------- Helpers globaux ---------- */
  private registerHelpers(): void {
    handlebars.registerHelper('eq', (a: any, b: any) => a === b);
    handlebars.registerHelper('formatPercent', (v: any) => (v ? `${v} %` : '—'));
  }

  /* ---------- API publique ---------- */
  compile(pagePath: string): HandlebarsTemplateDelegate {
    const file = path.join(this.pagesDir, `${pagePath}.hbs`);
    this.logger.log(`____ HandlebarsLoader.compile file: ${file}`);
    console.log(' _____ HandlebarsLoader.compile  file:',file )
    
    if (!fs.existsSync(file)) {
      throw new Error(`Template introuvable: ${file}`);
    }
    if (this.cache.has(file)) return this.cache.get(file)!;
    const tpl = handlebars.compile(fs.readFileSync(file, 'utf8'));
    this.cache.set(file, tpl);
    return tpl;
  }

  getSpecificCss(entityName: string): string {
    const file = path.join(this.stylesDir, `${entityName}.css`);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  }

  getBaseCss(): string {
    return fs.readFileSync(path.join(this.stylesDir, 'base.css'), 'utf8');
  }

  /* ---------- DEBUG : liste tous les partials enregistrés ---------- */
  private logRegisteredPartials(): void {
    const partials = Object.keys((handlebars as any).partials || {});
    this.logger.log(`📦 ${partials.length} partial(s) enregistrés :`);
    partials.forEach((p) => this.logger.log(`   → ${p}`));
  }
}