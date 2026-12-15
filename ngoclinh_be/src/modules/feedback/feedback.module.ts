import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module";
import { User } from "../users/entities/user.entity";
import { Feedback } from "./entities/feedback.entity";
import {
  AdminFeedbackController,
  FeedbackController,
  OptionalFeedbackAuthGuard,
} from "./feedback.controller";
import { FeedbackService } from "./feedback.service";

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Feedback, User])],
  controllers: [FeedbackController, AdminFeedbackController],
  providers: [FeedbackService, OptionalFeedbackAuthGuard],
})
export class FeedbackModule {}
