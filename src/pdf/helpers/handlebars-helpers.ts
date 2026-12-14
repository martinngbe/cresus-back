import * as handlebars from 'handlebars';

export function registerGlobalHelpers(): void {
  // Comparaisons
  handlebars.registerHelper('eq', (a: any, b: any) => a === b);
  handlebars.registerHelper('neq', (a: any, b: any) => a !== b);
  handlebars.registerHelper('gt', (a: any, b: any) => a > b);
  handlebars.registerHelper('lt', (a: any, b: any) => a < b);

  // Logique
  handlebars.registerHelper('and', (...args: any[]) => args.slice(0, -1).every(Boolean));
  handlebars.registerHelper('or', (...args: any[]) => args.slice(0, -1).some(Boolean));
  handlebars.registerHelper('not', (value: any) => !value);

  // Formatage
  handlebars.registerHelper('formatCurrency', (value: any) => {
    if (!value) return '—';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  });

  handlebars.registerHelper('formatPercent', (value: any) => {
    if (!value) return '—';
    return `${value} %`;
  });

  handlebars.registerHelper('formatDate', (value: any, format = 'fr-FR') => {
    if (!value) return '—';
    return new Date(value).toLocaleDateString(format);
  });

  handlebars.registerHelper('uppercase', (value: any) => {
    return value ? String(value).toUpperCase() : '';
  });

  handlebars.registerHelper('lowercase', (value: any) => {
    return value ? String(value).toLowerCase() : '';
  });

  // Mathématiques
  handlebars.registerHelper('add', (a: number, b: number) => a + b);
  handlebars.registerHelper('subtract', (a: number, b: number) => a - b);
  handlebars.registerHelper('multiply', (a: number, b: number) => a * b);
  handlebars.registerHelper('divide', (a: number, b: number) => (b !== 0 ? a / b : 0));

  // Conditionnel inversé
  handlebars.registerHelper('unless_eq', function(this: any, a: any, b: any, options: any) {
    return a !== b ? options.fn(this) : options.inverse(this);
  });
}