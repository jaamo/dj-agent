// Type declarations for Strudel custom element
import 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'strudel-editor': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          code?: string;
        },
        HTMLElement
      >;
    }
  }
}
