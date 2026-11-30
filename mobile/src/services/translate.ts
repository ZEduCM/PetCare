// A API do PetCare responde em inglês; o app mostra as mensagens em português.
const portuguese: Record<string, string> = {
  'Fill in all required fields.': 'Preencha todos os campos obrigatórios.',
  'Enter a valid email address.': 'Informe um e-mail válido.',
  'Password must be at least 8 characters.': 'A senha deve ter pelo menos 8 caracteres.',
  'Age must be a whole number from 0 to 100.': 'A idade deve ser um número inteiro de 0 a 100.',
  'Enter a valid date.': 'Informe uma data válida.',
  'Enter a valid time.': 'Informe um horário válido.',
  'Enter a valid vaccine date.': 'Informe uma data de vacina válida.',
  'Enter a valid id.': 'Informe um id válido.',
  'Invalid request body.': 'Dados inválidos.',
  'Enter your email and password to continue.': 'Informe e-mail e senha para continuar.',
  'Invalid email or password.': 'E-mail ou senha inválidos.',
  'This email is already registered.': 'Este e-mail já está cadastrado.',
  'Please log in to continue.': 'Faça login para continuar.',
  'Pet not found.': 'Pet não encontrado.',
  'Appointment not found.': 'Compromisso não encontrado.',
  'User registered successfully.': 'Usuário cadastrado com sucesso!',
  'Could not complete the operation.': 'Não foi possível concluir a operação.',
  'Weight must be a number from 0.1 to 1000.': 'O peso deve ser um número de 0,1 a 1000.',
  'Name and breed must have at most 100 characters.': 'Nome e raça devem ter no máximo 100 caracteres.',
  'Title must be at least 3 characters.': 'Use pelo menos 3 caracteres.',
  'Choose a valid category.': 'Selecione uma categoria válida.',
  'Choose a valid pet type.': 'Selecione um tipo de pet válido.',
  'Send a JPEG, PNG or WebP image.': 'Envie uma imagem JPEG, PNG ou WebP.',
  'The photo must be at most 2 MB.': 'A foto deve ter no máximo 2 MB.',
  'Photo storage is not configured.': 'O envio de fotos não está configurado.',
};

export function translate(message: string): string {
  return portuguese[message] ?? message;
}
