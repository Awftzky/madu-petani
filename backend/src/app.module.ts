import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AiModule } from './ai/ai.module.js';
import { CompanyModule } from './company/company.module.js';
import { MediaController } from './media/media.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [AuthModule, ProductsModule, AiModule, CompanyModule],
  controllers: [AppController, MediaController],
  providers: [AppService],
})
export class AppModule {}
