//Primary color #378321
export const EMAIL_TEMPLATES = [
  // 1. BIENVENIDA A LA IGLESIA
  {
    name: 'Bienvenida a la Iglesia',
    type: 'email' as const,
    entityType: 'member',
    subject: '¡Bienvenido a {{churchName}}! 🙏',
    content: `
      <Container style={{ padding: '40px 20px', maxWidth: '600px' }}>
        <Section style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Text style={{ fontSize: '48px', margin: '0' }}>🙏</Text>
          <Heading style={{ color: '#1a1a1a', fontSize: '28px', marginTop: '16px' }}>
            ¡Bienvenido a {{churchName}}!
          </Heading>
        </Section>

        <Section style={{ backgroundColor: '#f8f9fa', padding: '24px', borderRadius: '8px', marginBottom: '24px' }}>
          <Text style={{ fontSize: '16px', color: '#333', lineHeight: '1.6', margin: '0' }}>
            Hola <strong>{{firstName}} {{lastName}}</strong>,
          </Text>
          <Text style={{ fontSize: '16px', color: '#555', lineHeight: '1.6', marginTop: '16px' }}>
            Es un honor tenerte con nosotros. Estamos emocionados de acompañarte en tu camino de fe y crecimiento espiritual.
          </Text>
        </Section>

        <Section style={{ marginBottom: '24px' }}>
          <Heading style={{ fontSize: '20px', color: '#1a1a1a', marginBottom: '16px' }}>
            📅 Próximos Pasos
          </Heading>
          <Text style={{ fontSize: '15px', color: '#555', lineHeight: '1.6' }}>
            • Únete a nuestros servicios dominicales<br/>
            • Conoce nuestros grupos de vida<br/>
            • Participa en actividades comunitarias<br/>
            • Conecta con nuestra familia
          </Text>
        </Section>

        <Section style={{ textAlign: 'center', marginTop: '32px' }}>
          <Button
            href="#"
            style={{
              backgroundColor: '#378321',
              color: '#ffffff',
              padding: '14px 32px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            Explorar la Comunidad
          </Button>
        </Section>

        <Hr style={{ margin: '32px 0', borderColor: '#e5e7eb' }} />

        <Text style={{ fontSize: '14px', color: '#999', textAlign: 'center' }}>
          Si tienes preguntas, contáctanos en {{churchEmail}}
        </Text>
      </Container>
    `,
    locale: 'es'
  },

  // 2. FELIZ CUMPLEAÑOS
  {
    name: 'Feliz Cumpleaños',
    type: 'email' as const,
    entityType: 'member',
    subject: '🎉 ¡Feliz Cumpleaños {{firstName}}!',
    content: `
      <Container style={{ padding: '40px 20px', maxWidth: '600px' }}>
        <Section style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Text style={{ fontSize: '64px', margin: '0' }}>🎂🎉🎈</Text>
          <Heading style={{ color: '#1a1a1a', fontSize: '32px', marginTop: '16px' }}>
            ¡Feliz Cumpleaños!
          </Heading>
        </Section>

        <Section style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '32px',
          borderRadius: '12px',
          marginBottom: '24px',
          textAlign: 'center'
        }}>
          <Text style={{ fontSize: '18px', color: '#ffffff', lineHeight: '1.6', margin: '0' }}>
            <strong>{{firstName}} {{lastName}}</strong>
          </Text>
          <Text style={{ fontSize: '16px', color: '#ffffff', lineHeight: '1.8', marginTop: '16px' }}>
            En este día especial, queremos que sepas lo importante que eres para nuestra comunidad. 
            Que Dios bendiga tu nuevo año de vida con salud, prosperidad y muchas alegrías.
          </Text>
        </Section>

        <Section style={{ backgroundColor: '#fef3c7', padding: '24px', borderRadius: '8px', marginBottom: '24px' }}>
          <Text style={{ fontSize: '16px', color: '#92400e', lineHeight: '1.6', textAlign: 'center', fontStyle: 'italic', margin: '0' }}>
            "Este es el día que hizo el Señor; regocijémonos y alegrémonos en él." 
            <br/>Salmos 118:24
          </Text>
        </Section>

        <Section style={{ textAlign: 'center', marginTop: '32px' }}>
          <Text style={{ fontSize: '18px', color: '#333' }}>
            🎁 Con cariño,<br/>
            <strong>{{churchName}}</strong>
          </Text>
        </Section>
      </Container>
    `,
    locale: 'es'
  },

  // 3. RECUPERACIÓN DE CONTRASEÑA
  {
    name: 'Recuperar Contraseña',
    type: 'email' as const,
    entityType: 'user',
    subject: '🔐 Restablece tu contraseña - {{churchName}}',
    content: `
      <Container style={{ padding: '40px 20px', maxWidth: '600px' }}>
        <Section style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Text style={{ fontSize: '48px', margin: '0' }}>🔐</Text>
          <Heading style={{ color: '#1a1a1a', fontSize: '26px', marginTop: '16px' }}>
            Restablece tu Contraseña
          </Heading>
        </Section>

        <Section style={{ marginBottom: '24px' }}>
          <Text style={{ fontSize: '16px', color: '#333', lineHeight: '1.6' }}>
            Hola <strong>{{firstName}}</strong>,
          </Text>
          <Text style={{ fontSize: '16px', color: '#555', lineHeight: '1.6', marginTop: '16px' }}>
            Recibimos una solicitud para restablecer la contraseña de tu cuenta en {{churchName}}.
          </Text>
        </Section>

        <Section style={{ backgroundColor: '#fef2f2', padding: '20px', borderRadius: '8px', marginBottom: '24px' }}>
          <Text style={{ fontSize: '14px', color: '#991b1b', lineHeight: '1.6', margin: '0' }}>
            ⚠️ <strong>Importante:</strong> Este enlace expirará en 1 hora por seguridad.
          </Text>
        </Section>

        <Section style={{ textAlign: 'center', marginTop: '32px', marginBottom: '32px' }}>
          <Button
            href="{{resetUrl}}"
            style={{
              backgroundColor: '#378321',
              color: '#ffffff',
              padding: '14px 32px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            Restablecer Contraseña
          </Button>
        </Section>

        <Section style={{ backgroundColor: '#f3f4f6', padding: '20px', borderRadius: '8px' }}>
          <Text style={{ fontSize: '14px', color: '#666', lineHeight: '1.6', margin: '0' }}>
            Si no solicitaste este cambio, puedes ignorar este correo. Tu contraseña permanecerá segura.
          </Text>
        </Section>

        <Hr style={{ margin: '32px 0', borderColor: '#e5e7eb' }} />

        <Text style={{ fontSize: '13px', color: '#999', textAlign: 'center' }}>
          Por razones de seguridad, nunca compartas este enlace con nadie.
        </Text>
      </Container>
    `,
    locale: 'es'
  },

  // 4. INVITACIÓN A EVENTO
  {
    name: 'Invitación a Evento',
    type: 'email' as const,
    entityType: 'event',
    subject: '📅 Invitación: {{title}} - {{eventDate}}',
    content: `
      <Container style={{ padding: '40px 20px', maxWidth: '600px' }}>
        <Section style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Text style={{ fontSize: '48px', margin: '0' }}>🎪</Text>
          <Heading style={{ color: '#1a1a1a', fontSize: '28px', marginTop: '16px' }}>
            ¡Estás Invitado!
          </Heading>
        </Section>

        <Section style={{ 
          backgroundColor: '#dbeafe',
          padding: '32px',
          borderRadius: '12px',
          marginBottom: '24px'
        }}>
          <Heading style={{ fontSize: '24px', color: '#1e40af', margin: '0 0 16px 0' }}>
            {{title}}
          </Heading>
          <Text style={{ fontSize: '16px', color: '#1e3a8a', lineHeight: '1.6' }}>
            {{description}}
          </Text>
        </Section>
        
        <Image src="{{image}}" alt="Evento" style={{ maxWidth: '100%', height: 'auto' }} />

        <Section style={{ marginBottom: '24px' }}>
          <Row>
            <Column>
              <Text style={{ fontSize: '15px', color: '#666', margin: '8px 0' }}>
                📅 <strong>Fecha:</strong> {{eventDate}}
              </Text>
            </Column>
          </Row>
          <Row>
            <Column>
              <Text style={{ fontSize: '15px', color: '#666', margin: '8px 0' }}>
                🕐 <strong>Hora:</strong> {{eventTime}}
              </Text>
            </Column>
          </Row>
          <Row>
            <Column>
              <Text style={{ fontSize: '15px', color: '#666', margin: '8px 0' }}>
                📍 <strong>Lugar:</strong> {{location}}
              </Text>
            </Column>
          </Row>
        </Section>

        <Section style={{ textAlign: 'center', marginTop: '32px' }}>
          <Button
            href="{{eventUrl}}"
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              padding: '14px 32px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            Confirmar Asistencia
          </Button>
        </Section>

        <Hr style={{ margin: '32px 0', borderColor: '#e5e7eb' }} />

        <Text style={{ fontSize: '14px', color: '#999', textAlign: 'center' }}>
          ¡Te esperamos! No olvides invitar a tus amigos y familiares 💙
        </Text>
      </Container>
    `,
    locale: 'es'
  },

  // 5. BOLETÍN DE NOTICIAS
  {
    name: 'Boletín de Noticias',
    type: 'email' as const,
    entityType: 'new',
    subject: '📰 Noticias de {{churchName}} - {{date}}',
    content: `
      <Container style={{ padding: '40px 20px', maxWidth: '600px' }}>
        <Section style={{ 
          backgroundColor: '#1e293b',
          padding: '24px',
          borderRadius: '8px 8px 0 0',
          textAlign: 'center'
        }}>
          <Heading style={{ color: '#ffffff', fontSize: '26px', margin: '0' }}>
            📰 Boletín Semanal
          </Heading>
          <Text style={{ color: '#cbd5e1', fontSize: '14px', marginTop: '8px' }}>
            {{churchName}} - {{date}}
          </Text>
        </Section>

        <Section style={{ backgroundColor: '#ffffff', padding: '32px', border: '1px solid #e5e7eb' }}>
          <Heading style={{ fontSize: '20px', color: '#1a1a1a', marginBottom: '16px' }}>
            🌟 Destacado de la Semana
          </Heading>
          <Text style={{ fontSize: '16px', color: '#555', lineHeight: '1.6' }}>
            {{content}}
          </Text>
        </Section>

        <Section style={{ textAlign: 'center', marginTop: '32px' }}>
          <Button
            href="{{websiteUrl}}"
            style={{
              backgroundColor: '#059669',
              color: '#ffffff',
              padding: '14px 32px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            Ver Más Noticias
          </Button>
        </Section>
      </Container>
    `,
    locale: 'es'
  },

  // 6. NOTIFICACIÓN GENERAL
  {
    name: 'Notificación General',
    type: 'email' as const,
    entityType: 'notification',
    subject: '🔔 {{title}}',
    content: `
      <Container style={{ padding: '40px 20px', maxWidth: '600px' }}>
        <Section style={{ textAlign: 'center', marginBottom: '24px' }}>
          <Text style={{ fontSize: '48px', margin: '0' }}>🔔</Text>
        </Section>

        <Section style={{ 
          backgroundColor: '#f0f9ff',
          padding: '24px',
          borderLeft: '4px solid #0284c7',
          borderRadius: '4px',
          marginBottom: '24px'
        }}>
          <Heading style={{ fontSize: '22px', color: '#0c4a6e', margin: '0 0 12px 0' }}>
            {{title}}
          </Heading>
          <Text style={{ fontSize: '16px', color: '#475569', lineHeight: '1.6', margin: '0' }}>
            {{message}}
          </Text>
        </Section>

        <Section style={{ marginTop: '24px' }}>
          <Text style={{ fontSize: '14px', color: '#64748b', lineHeight: '1.6' }}>
            📅 <strong>Fecha:</strong> {{createdAt}}<br/>       
          </Text>
        </Section>

        <Section style={{ textAlign: 'center', marginTop: '32px' }}>
          <Button
            href="{{actionUrl}}"
            style={{
              backgroundColor: '#0284c7',
              color: '#ffffff',
              padding: '12px 28px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '15px',
              fontWeight: '600'
            }}
          >
            Ver Detalles
          </Button>
        </Section>

        <Hr style={{ margin: '32px 0', borderColor: '#e5e7eb' }} />

        <Text style={{ fontSize: '13px', color: '#999', textAlign: 'center' }}>
          Este es un mensaje automático de {{churchName}}
        </Text>
      </Container>
    `,
    locale: 'es'
  },

  // 7. FACTURA/RECIBO DE DONACIÓN
  {
    name: 'Recibo de Donación',
    type: 'email' as const,
    entityType: 'donation',
    subject: '🧾 Recibo de Donación #{{invoiceNumber}} - {{churchName}}',
    content: `
      <Container style={{ padding: '40px 20px', maxWidth: '600px' }}>
        <Section style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Text style={{ fontSize: '48px', margin: '0' }}>🧾</Text>
          <Heading style={{ color: '#1a1a1a', fontSize: '26px', marginTop: '16px' }}>
            Recibo de Donación
          </Heading>
        </Section>

        <Section style={{ backgroundColor: '#f8f9fa', padding: '24px', borderRadius: '8px', marginBottom: '24px' }}>
          <Text style={{ fontSize: '16px', color: '#333', margin: '0' }}>
            <strong>{{donorName}}</strong><br/>
            {{donorEmail}}
          </Text>
        </Section>

        <Section style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '24px', marginBottom: '24px' }}>
          <Row>
            <Column>
              <Text style={{ fontSize: '14px', color: '#666', margin: '0' }}>
                <strong>Número de Recibo:</strong>
              </Text>
            </Column>
            <Column style={{ textAlign: 'right' }}>
              <Text style={{ fontSize: '14px', color: '#333', margin: '0' }}>
                #{{invoiceNumber}}
              </Text>
            </Column>
          </Row>
          <Hr style={{ margin: '16px 0', borderColor: '#e5e7eb' }} />
          <Row>
            <Column>
              <Text style={{ fontSize: '14px', color: '#666', margin: '0' }}>
                <strong>Fecha:</strong>
              </Text>
            </Column>
            <Column style={{ textAlign: 'right' }}>
              <Text style={{ fontSize: '14px', color: '#333', margin: '0' }}>
                {{date}}
              </Text>
            </Column>
          </Row>
          <Hr style={{ margin: '16px 0', borderColor: '#e5e7eb' }} />
          <Row>
            <Column>
              <Text style={{ fontSize: '14px', color: '#666', margin: '0' }}>
                <strong>Concepto:</strong>
              </Text>
            </Column>
            <Column style={{ textAlign: 'right' }}>
              <Text style={{ fontSize: '14px', color: '#333', margin: '0' }}>
                {{note}}
              </Text>
            </Column>
          </Row>
          <Hr style={{ margin: '16px 0', borderColor: '#e5e7eb' }} />
          <Row>
            <Column>
              <Text style={{ fontSize: '18px', color: '#059669', margin: '0' }}>
                <strong>Total:</strong>
              </Text>
            </Column>
            <Column style={{ textAlign: 'right' }}>
              <Text style={{ fontSize: '24px', color: '#059669', margin: '0', fontWeight: '700' }}>
                $ {{amount}}
              </Text>
            </Column>
          </Row>
        </Section>

        <Section style={{ backgroundColor: '#ecfdf5', padding: '24px', borderRadius: '8px', textAlign: 'center' }}>
          <Text style={{ fontSize: '16px', color: '#065f46', lineHeight: '1.6', margin: '0' }}>
            💚 <strong>¡Gracias por tu generosidad!</strong><br/>
            Tu apoyo hace posible nuestra misión.
          </Text>
        </Section>

        <Hr style={{ margin: '32px 0', borderColor: '#e5e7eb' }} />

        <Text style={{ fontSize: '13px', color: '#999', textAlign: 'center' }}>
          Este recibo es válido para fines fiscales<br/>
          {{churchName}} - {{churchAddress}}
        </Text>
      </Container>
    `,
    locale: 'es'
  },

  // 8. RECORDATORIO DE REUNIÓN/SERVICIO
  {
    name: 'Recordatorio de Servicio',
    type: 'email' as const,
    entityType: 'service',
    subject: '⏰ Recordatorio: {{name}} - Mañana a las {{time}}',
    content: `
      <Container style={{ padding: '40px 20px', maxWidth: '600px' }}>
        <Section style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Text style={{ fontSize: '56px', margin: '0' }}>⏰</Text>
          <Heading style={{ color: '#1a1a1a', fontSize: '28px', marginTop: '16px' }}>
            ¡No lo Olvides!
          </Heading>
        </Section>

        <Section style={{ 
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          padding: '32px',
          borderRadius: '12px',
          textAlign: 'center',
          marginBottom: '24px'
        }}>
          <Heading style={{ color: '#ffffff', fontSize: '24px', margin: '0 0 16px 0' }}>
            {{serviceName}}
          </Heading>
          <Text style={{ fontSize: '20px', color: '#ffffff', fontWeight: '600', margin: '0' }}>
            🕐 {{serviceTime}}
          </Text>
          <Text style={{ fontSize: '16px', color: '#ffffff', marginTop: '8px' }}>
            📍 {{churchLocation}}
          </Text>
        </Section>

        <Section style={{ marginBottom: '24px' }}>
          <Text style={{ fontSize: '15px', color: '#555', lineHeight: '1.6' }}>
            Hola <strong>{{memberName}}</strong>,<br/><br/>
            Te recordamos que mañana tenemos nuestro servicio. ¡Esperamos verte allí!
          </Text>
        </Section>

        <Section style={{ textAlign: 'center', marginTop: '32px' }}>
          <Button
            href="{{calendarUrl}}"
            style={{
              backgroundColor: '#378321',
              color: '#ffffff',
              padding: '14px 32px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            Agregar a mi Calendario
          </Button>
        </Section>

        <Hr style={{ margin: '32px 0', borderColor: '#e5e7eb' }} />

        <Text style={{ fontSize: '14px', color: '#999', textAlign: 'center' }}>
          ¿No puedes asistir? Avísanos respondiendo este correo 💌
        </Text>
      </Container>
    `,
    locale: 'es'
  }
];