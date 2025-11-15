import { promises as fs } from 'fs';
import { join } from 'path';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import type { VaultAccount } from '@shared/schema';

const DATA_DIR = join(process.cwd(), 'server', 'bot', 'data');
const VAULT_FILE = join(DATA_DIR, 'vault.json');
const BACKUP_DIR = join(DATA_DIR, 'backups');

interface VaultData {
  accounts: VaultAccount[];
}

class VaultService {
  private data: VaultData = { accounts: [] };
  private writeLock: Promise<void> = Promise.resolve();

  async initialize(): Promise<void> {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.mkdir(BACKUP_DIR, { recursive: true });
      
      try {
        const content = await fs.readFile(VAULT_FILE, 'utf-8');
        this.data = JSON.parse(content);
      } catch (error) {
        this.data = { accounts: [] };
        await this.save();
      }
    } catch (error) {
      console.error('Failed to initialize vault service:', error);
      throw error;
    }
  }

  private async save(): Promise<void> {
    this.writeLock = this.writeLock.then(async () => {
      try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupFile = join(BACKUP_DIR, `vault-${timestamp}.json`);
        
        try {
          await fs.copyFile(VAULT_FILE, backupFile);
        } catch {
          // Ignore if file doesn't exist yet
        }

        await fs.writeFile(VAULT_FILE, JSON.stringify(this.data, null, 2), 'utf-8');

        const backups = await fs.readdir(BACKUP_DIR);
        if (backups.length > 10) {
          backups.sort();
          const toDelete = backups.slice(0, backups.length - 10);
          for (const file of toDelete) {
            await fs.unlink(join(BACKUP_DIR, file));
          }
        }
      } catch (error) {
        console.error('Failed to save vault data:', error);
        throw error;
      }
    });

    await this.writeLock;
  }

  async createAccount(discordUserId: string, password: string): Promise<{ accountId: string; account: VaultAccount }> {
    const existing = this.data.accounts.find(acc => acc.discordUserId === discordUserId);
    if (existing) {
      throw new Error('You already have an account! Use /checkmoney to access it.');
    }

    const accountId = nanoid(10);
    const passwordHash = await bcrypt.hash(password, 12);

    const account: VaultAccount = {
      discordUserId,
      accountId,
      passwordHash,
      balance: 0,
      createdAt: new Date().toISOString(),
    };

    this.data.accounts.push(account);
    await this.save();

    return { accountId, account };
  }

  async getAccountByDiscordId(discordUserId: string): Promise<VaultAccount | undefined> {
    return this.data.accounts.find(acc => acc.discordUserId === discordUserId);
  }

  async getAccountByAccountId(accountId: string): Promise<VaultAccount | undefined> {
    return this.data.accounts.find(acc => acc.accountId === accountId);
  }

  async validateCredentials(accountId: string, password: string): Promise<VaultAccount | null> {
    const account = this.data.accounts.find(acc => acc.accountId === accountId);
    if (!account) {
      return null;
    }

    const isValid = await bcrypt.compare(password, account.passwordHash);
    return isValid ? account : null;
  }

  async adjustBalance(discordUserId: string, amount: number): Promise<VaultAccount> {
    const account = this.data.accounts.find(acc => acc.discordUserId === discordUserId);
    if (!account) {
      throw new Error('Account not found');
    }

    account.balance += amount;
    
    if (account.balance < 0) {
      account.balance -= amount;
      throw new Error('Insufficient balance');
    }

    await this.save();
    return account;
  }

  async setBalance(discordUserId: string, amount: number): Promise<VaultAccount> {
    const account = this.data.accounts.find(acc => acc.discordUserId === discordUserId);
    if (!account) {
      throw new Error('Account not found');
    }

    if (amount < 0) {
      throw new Error('Balance cannot be negative');
    }

    account.balance = amount;
    await this.save();
    return account;
  }

  getAllAccounts(): VaultAccount[] {
    return [...this.data.accounts];
  }
}

export const vaultService = new VaultService();
