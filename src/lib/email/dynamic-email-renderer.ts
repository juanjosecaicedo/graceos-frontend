import { render } from '@react-email/render';
import * as EmailComponents from '@react-email/components';
import { transform } from '@babel/standalone';
import React from 'react';

export class DynamicEmailRenderer {
  /**
   * Render a JSX string to HTML using React email components
   */
  static async renderJSXToHTML(jsxContent: string): Promise<string> {
    try {
      const componentCode = this.transformJSXToCode(jsxContent);
      const EmailComponent = this.createReactComponent(componentCode);
      return await render(EmailComponent);
    } catch (error) {
      console.error('Error rendering JSX template:', error);
      throw new Error(
        `Failed to render email template: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Transforms JSX string into executable JavaScript code
   */
  private static transformJSXToCode(jsxString: string): string {
    // Wrap the content in a valid component with a complete structure
    const wrappedJSX = `
      function EmailTemplate() {
        return (
          <Html>
            <Head />
            <Body>
              ${jsxString}
            </Body>
          </Html>
        );
      }
    `;

    try {
      const result = transform(wrappedJSX, {
        presets: ['react'],
        filename: 'email-template.jsx',
      });

      return result.code || '';
    } catch (error) {
      console.error('Error transforming JSX:', error);
      throw new Error(
        `JSX transformation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Create an executable React component from transpiled code
   */
  private static createReactComponent(code: string): React.ReactElement {
    try {
      // Destructurar todos los componentes de React Email
      const componentFunction = new Function(
        'React',
        'EmailComponents',
        `
        const {
          Html,
          Head,
          Button,
          Container,
          CodeBlock,
          CodeInline,
          Column,
          Row,
          Font,
          Heading,
          Hr,
          Img,
          Link,
          Markdown,
          Preview,
          Section,
          Tailwind,
          Text,
          Body,
        } = EmailComponents;

        ${code}
       
        return EmailTemplate();`
      );

      return componentFunction(React, EmailComponents);
    } catch (error) {
      console.error('Error creating React component:', error);
      throw new Error(
        `Component creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}