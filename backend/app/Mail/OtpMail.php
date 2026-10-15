<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OtpMail extends Mailable
{
    public function __construct(public string $name, public string $code) {}

    public function build()
    {
        return $this->subject('Your Unfiltered verification code')
            ->html("<p>Hi {$this->name},</p>
                    <p>Your verification code is:</p>
                    <h2 style='letter-spacing:6px'>{$this->code}</h2>
                    <p>It expires in 10 minutes. If you didn't sign up, ignore this email.</p>");
    }
}
