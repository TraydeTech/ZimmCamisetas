import { QRCodeSVG } from 'qrcode.react';
import { Card } from '@/components/ui/card';
import { formatPrice } from '@/utils/format';

interface PixQrCodeProps {
  amount: number;
  description?: string;
  pixKey?: string;
  merchantName?: string;
}

/**
 * Gera o payload PIX no formato EMV
 * Formato: 00020126... (código EMV completo)
 */
function generatePixPayload(
  amount: number,
  pixKey: string = '',
  merchantName: string = 'Zimm Camisetas',
  description: string = 'Pagamento de pedido'
): string {
  // Se não tiver chave PIX configurada, retorna um payload básico
  // que pode ser usado para exibir o valor
  if (!pixKey) {
    // Payload básico sem chave (para demonstração)
    // Em produção, você precisaria de uma chave PIX válida
    const amountStr = amount.toFixed(2);
    return `00020126${merchantName}${description}${amountStr}`;
  }

  // Formato EMV completo para PIX
  // Este é um exemplo simplificado - em produção use uma biblioteca adequada
  const payload = [
    '000201', // Payload Format Indicator
    '26', // Merchant Account Information
    `0014br.gov.bcb.pix`, // GUI
    `01${String(pixKey.length).padStart(2, '0')}${pixKey}`, // Chave PIX
    '52040000', // Merchant Category Code
    '5303986', // Transaction Currency (BRL)
    `54${String(amount.toFixed(2).length).padStart(2, '0')}${amount.toFixed(2)}`, // Transaction Amount
    '5802BR', // Country Code
    `59${String(merchantName.length).padStart(2, '0')}${merchantName}`, // Merchant Name
    `60${String(description.length).padStart(2, '0')}${description}`, // Additional Data Field Template
    '62070503***', // Unreserved Templates
    '6304', // CRC16
  ].join('');

  // Calcular CRC16 (simplificado - em produção use cálculo correto)
  const crc = 'ABCD'; // Placeholder - calcular CRC16 real
  return payload + crc;
}

export function PixQrCode({ amount, description, pixKey, merchantName }: PixQrCodeProps) {
  // Chave PIX padrão (deve vir de configuração)
  const defaultPixKey = import.meta.env.VITE_PIX_KEY || '';
  const key = pixKey || defaultPixKey;
  
  // Gerar payload PIX
  const pixPayload = generatePixPayload(
    amount,
    key,
    merchantName || 'Zimm Camisetas',
    description || `Pagamento de R$ ${amount.toFixed(2)}`
  );

  // Se não tiver chave PIX, usar um formato alternativo que mostra o valor
  const qrCodeValue = key 
    ? pixPayload 
    : `PIX: R$ ${amount.toFixed(2)} - ${merchantName || 'Zimm Camisetas'}`;

  return (
    <Card className="p-6">
      <div className="flex flex-col items-center space-y-4">
        {/* Logos */}
        <div className="flex items-center justify-center gap-4 mb-2">
          <div className="text-2xl font-bold text-green-600">Sicredi</div>
          <div className="text-2xl font-bold text-teal-500">pix</div>
        </div>

        {/* Instrução */}
        <p className="text-sm text-center text-muted-foreground max-w-md">
          Aponte a câmera do celular para o Código QR e<br />
          obtenha todos os detalhes do pagamento
        </p>

        {/* QR Code */}
        <div className="p-4 bg-white rounded-lg border-2 border-gray-200">
          <QRCodeSVG
            value={qrCodeValue}
            size={256}
            level="H"
            includeMargin={true}
          />
        </div>

        {/* Valor do pagamento */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-1">Valor a pagar:</p>
          <p className="text-2xl font-bold text-primary">{formatPrice(amount)}</p>
        </div>

        {/* Informações adicionais */}
        {description && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        )}

        {/* Aviso */}
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-900 text-center">
            <strong>Importante:</strong> Após realizar o pagamento, envie o comprovante para finalizar seu pedido.
          </p>
        </div>
      </div>
    </Card>
  );
}

