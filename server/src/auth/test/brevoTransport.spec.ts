import { createTransport } from 'nodemailer';
import { brevoTransport } from '../mail/brevoTransport';

describe('brevoTransport', () => {
  const fetchMock = jest.spyOn(global, 'fetch');
  const mailer = createTransport(brevoTransport('key') as any, { from: 'Movie Atlas <a@example.test>' });
  const mail = { to: 'b@example.test', subject: 'Verify', html: '<b>123456</b>' };
  afterAll(() => fetchMock.mockRestore());

  it('posts the rendered mail over HTTPS', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"messageId":"1"}', { status: 201 }));
    await mailer.sendMail(mail);
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toEqual({
      sender: { name: 'Movie Atlas', email: 'a@example.test' },
      to: [{ email: 'b@example.test' }],
      subject: 'Verify',
      htmlContent: '<b>123456</b>',
    });
  });

  it('fails loudly when the API refuses', async () => {
    fetchMock.mockResolvedValueOnce(new Response('unauthorized', { status: 401 }));
    await expect(mailer.sendMail(mail)).rejects.toThrow('401');
  });
});
