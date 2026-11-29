use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{self, Mint, Token, TokenAccount, TransferChecked},
};

declare_id!("AuaJN5yYnswdxNh8PBiFf7w9HGU1Uv1mCB7T6f75C7rD");

#[program]
pub mod parcela {
    use super::*;

    pub fn initialize_goal(
        ctx: Context<InitializeGoal>,
        goal_id: [u8; 16],
        target: u64,
    ) -> Result<()> {
        require_gt!(target, 0, ParcelaError::ZeroAmount);
        ctx.accounts.goal.set_inner(Goal {
            owner: ctx.accounts.owner.key(),
            mint: ctx.accounts.mint.key(),
            goal_id,
            target,
            bump: ctx.bumps.goal,
        });
        Ok(())
    }

    pub fn deposit(ctx: Context<MoveTokens>, amount: u64) -> Result<()> {
        require_gt!(amount, 0, ParcelaError::ZeroAmount);
        let transfer = TransferChecked {
            from: ctx.accounts.owner_token.to_account_info(),
            mint: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
            authority: ctx.accounts.owner.to_account_info(),
        };
        token::transfer_checked(
            CpiContext::new(ctx.accounts.token_program.key(), transfer),
            amount,
            ctx.accounts.mint.decimals,
        )
    }

    pub fn withdraw(ctx: Context<MoveTokens>, amount: u64) -> Result<()> {
        require_gt!(amount, 0, ParcelaError::ZeroAmount);
        require_gte!(ctx.accounts.vault.amount, amount, ParcelaError::InsufficientFunds);
        let goal = &ctx.accounts.goal;
        let bump = [goal.bump];
        let seeds: &[&[u8]] = &[b"goal", goal.owner.as_ref(), goal.goal_id.as_ref(), &bump];
        let signer = &[seeds];
        let transfer = TransferChecked {
            from: ctx.accounts.vault.to_account_info(),
            mint: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.owner_token.to_account_info(),
            authority: goal.to_account_info(),
        };
        token::transfer_checked(
            CpiContext::new(ctx.accounts.token_program.key(), transfer).with_signer(signer),
            amount,
            ctx.accounts.mint.decimals,
        )
    }
}

#[derive(Accounts)]
#[instruction(goal_id: [u8; 16])]
pub struct InitializeGoal<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    pub mint: Account<'info, Mint>,
    #[account(
        init,
        payer = owner,
        space = 8 + Goal::INIT_SPACE,
        seeds = [b"goal", owner.key().as_ref(), goal_id.as_ref()],
        bump,
    )]
    pub goal: Account<'info, Goal>,
    #[account(
        init_if_needed,
        payer = owner,
        associated_token::mint = mint,
        associated_token::authority = goal,
        associated_token::token_program = token_program,
    )]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct MoveTokens<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    pub mint: Account<'info, Mint>,
    #[account(
        has_one = owner,
        has_one = mint,
        seeds = [b"goal", owner.key().as_ref(), goal.goal_id.as_ref()],
        bump = goal.bump,
    )]
    pub goal: Account<'info, Goal>,
    #[account(
        init_if_needed,
        payer = owner,
        associated_token::mint = mint,
        associated_token::authority = owner,
        associated_token::token_program = token_program,
    )]
    pub owner_token: Account<'info, TokenAccount>,
    #[account(
        mut,
        associated_token::mint = mint,
        associated_token::authority = goal,
        associated_token::token_program = token_program,
    )]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Goal {
    pub owner: Pubkey,
    pub mint: Pubkey,
    pub goal_id: [u8; 16],
    pub target: u64,
    pub bump: u8,
}

#[error_code]
pub enum ParcelaError {
    #[msg("Amount must be greater than zero")]
    ZeroAmount,
    #[msg("Vault has insufficient funds")]
    InsufficientFunds,
}
