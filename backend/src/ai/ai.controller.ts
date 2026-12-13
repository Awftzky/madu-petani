import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { ProductDraftDto } from './dto/product-draft.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('product-draft')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  suggestProductDraft(@Body() input: ProductDraftDto) {
    return this.aiService.suggestProductDraft(input.notes.trim());
  }
}
